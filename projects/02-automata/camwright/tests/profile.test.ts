// AUT-FR-010 to AUT-FR-013: profile synthesis and checks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkContinuity, checkPressureAngle, checkUndercut, type Diagram, synthesize } from '../core/index.ts';

const example: Diagram = {
  segments: [
    { type: 'rise', law: 'cycloidal', spanDeg: 120, lift: 20 },
    { type: 'dwell', spanDeg: 60 },
    { type: 'return', law: 'cycloidal', spanDeg: 120, lift: 20 },
    { type: 'dwell', spanDeg: 60 },
  ],
};

test('AUT-FR-010: default resolution is 0.5° and coarser steps are refused', () => {
  const p = synthesize(example, { baseRadius: 40, tipRadius: 3 });
  assert.equal(p.samples.length, 720);
  assert.equal(p.samples[1].thetaDeg, 0.5);
  assert.equal(synthesize(example, { baseRadius: 40, tipRadius: 3, stepDeg: 0.25 }).samples.length, 1440);
  assert.throws(() => synthesize(example, { baseRadius: 40, tipRadius: 3, stepDeg: 1 }), RangeError);
  assert.throws(() => synthesize(example, { baseRadius: 40, tipRadius: 3, stepDeg: 0.7 }), RangeError);
});

test('AUT-FR-010: pitch radius is Rb + rf + s, and θ = 0 sits on +y', () => {
  const p = synthesize(example, { baseRadius: 40, tipRadius: 3 });
  const s0 = p.samples[0];
  assert.ok(Math.abs(s0.pitch.x) < 1e-12 && Math.abs(s0.pitch.y - 43) < 1e-12);
  const top = p.samples.find((q) => q.thetaDeg === 150)!;
  assert.ok(Math.abs(top.pitchRadius - 63) < 1e-9);
});

test('AUT-FR-010: the cam surface lies one tip radius inside the pitch curve', () => {
  const rf = 3;
  const p = synthesize(example, { baseRadius: 40, tipRadius: rf, stepDeg: 0.1 });
  const pitch = p.samples.map((q) => q.pitch);
  for (const q of p.samples.filter((_, i) => i % 50 === 0)) {
    // Smallest distance from this surface point to the sampled pitch curve.
    const d = Math.min(...pitch.map((c) => Math.hypot(c.x - q.profile.x, c.y - q.profile.y)));
    assert.ok(Math.abs(d - rf) < 0.01, `at ${q.thetaDeg}° distance is ${d}`);
  }
  // On the dwells the surface is a circle of radius Rb (bottom) and Rb + h (top).
  const r = (deg: number) => {
    const q = p.samples.find((x) => Math.abs(x.thetaDeg - deg) < 1e-9)!;
    return Math.hypot(q.profile.x, q.profile.y);
  };
  assert.ok(Math.abs(r(330) - 40) < 1e-9);
  assert.ok(Math.abs(r(150) - 60) < 1e-9);
});

test('AUT-FR-011: pressure angle equals atan(v / R) at the rise midpoint', () => {
  const p = synthesize(example, { baseRadius: 40, tipRadius: 0 });
  const mid = p.samples.find((q) => q.thetaDeg === 60)!;
  // Hand value: v = 2h/β = 2·20/(2π/3) = 19.0986 mm/rad; R = 40 + 10 = 50 mm.
  const expected = (Math.atan((2 * 20) / ((2 * Math.PI) / 3) / 50) * 180) / Math.PI;
  assert.ok(Math.abs(mid.pressureAngleDeg - expected) < 1e-9);
  assert.ok(Math.abs(expected - 20.905) < 1e-3);
  const ret = p.samples.find((q) => q.thetaDeg === 240)!;
  assert.ok(Math.abs(ret.pressureAngleDeg + expected) < 1e-9, 'return is the mirror image');
});

test('AUT-FR-011: flags pressure angles above the limit; the default limit is 30°', () => {
  const small = synthesize(example, { baseRadius: 10, tipRadius: 0 });
  const report = checkPressureAngle(small);
  assert.equal(report.limitDeg, 30);
  assert.equal(report.ok, false);
  assert.ok(report.overLimitDeg.length > 0 && report.maxAbsDeg > 30);
  assert.equal(checkPressureAngle(synthesize(example, { baseRadius: 40, tipRadius: 0 })).ok, true);
  assert.equal(checkPressureAngle(synthesize(example, { baseRadius: 40, tipRadius: 0 }), 15).ok, false);
});

test('AUT-FR-012: pitch curvature equals R on a dwell and matches a three-point circle elsewhere', () => {
  const p = synthesize(example, { baseRadius: 40, tipRadius: 3, stepDeg: 0.05 });
  const n = p.samples.length;
  const dwell = p.samples.find((q) => q.thetaDeg === 330)!;
  assert.ok(Math.abs(dwell.pitchCurvature - 43) < 1e-9);
  for (const deg of [20, 60, 100, 200, 260]) {
    const i = Math.round(deg / 0.05);
    const [a, b, c] = [p.samples[(i - 1 + n) % n].pitch, p.samples[i].pitch, p.samples[(i + 1) % n].pitch];
    // Circumradius of three points: |ab||bc||ca| / (2·|cross|).
    const ab = Math.hypot(b.x - a.x, b.y - a.y);
    const bc = Math.hypot(c.x - b.x, c.y - b.y);
    const ca = Math.hypot(a.x - c.x, a.y - c.y);
    const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    const radius = (ab * bc * ca) / (2 * Math.abs(cross));
    const rho = p.samples[i].pitchCurvature;
    assert.ok(Math.abs(Math.abs(rho) - radius) / radius < 1e-3, `at ${deg}°: ${rho} vs ${radius}`);
  }
});

test('AUT-FR-012: flags undercut when the tip radius reaches the smallest convex radius', () => {
  const ok = checkUndercut(synthesize(example, { baseRadius: 40, tipRadius: 3 }));
  assert.equal(ok.ok, true);
  // A sharp, high rise on a small cam. Hand value at the peak (v = 0):
  // ρ = R² / (R − a), R = 10 + 6 + 30 = 46 mm, a = −π²h/(2β²) with β = 30°, so ρ ≈ 3.61 mm < 6 mm.
  const sharp: Diagram = {
    segments: [
      { type: 'rise', law: 'simple-harmonic', spanDeg: 30, lift: 30 },
      { type: 'return', law: 'simple-harmonic', spanDeg: 30, lift: 30 },
      { type: 'dwell', spanDeg: 300 },
    ],
  };
  const profile = synthesize(sharp, { baseRadius: 10, tipRadius: 6 });
  const bad = checkUndercut(profile);
  const beta = Math.PI / 6;
  const a = -(Math.PI ** 2 * 30) / (2 * beta ** 2);
  const peak = 46 ** 2 / (46 - a);
  assert.ok(Math.abs(peak - 3.61) < 0.01);
  assert.ok(Math.abs(profile.samples[60].pitchCurvature - peak) < 1e-9);
  assert.equal(bad.ok, false);
  assert.ok(bad.minConvexRadius <= peak + 1e-9 && bad.undercutDeg.includes(30));
});

test('AUT-FR-013: cycloidal next to dwells has no jumps', () => {
  assert.deepEqual(checkContinuity(example), []);
});

test('AUT-FR-013: simple harmonic next to a dwell jumps in acceleration and names the law', () => {
  const shm: Diagram = {
    segments: [
      { type: 'rise', law: 'simple-harmonic', spanDeg: 120, lift: 20 },
      { type: 'dwell', spanDeg: 60 },
      { type: 'return', law: 'cycloidal', spanDeg: 120, lift: 20 },
      { type: 'dwell', spanDeg: 60 },
    ],
  };
  const found = checkContinuity(shm);
  assert.deepEqual(
    found.map((d) => [d.atDeg, d.quantity, d.causedBy]),
    [
      [120, 'acceleration', ['simple-harmonic']],
      [0, 'acceleration', ['simple-harmonic']],
    ],
  );
  assert.match(found[0].message, /caused by the simple-harmonic law/);
});

test('AUT-FR-013: a rise straight into a return of different spans jumps in acceleration', () => {
  const d: Diagram = {
    segments: [
      { type: 'rise', law: 'simple-harmonic', spanDeg: 90, lift: 10 },
      { type: 'return', law: 'simple-harmonic', spanDeg: 270, lift: 10 },
    ],
  };
  const found = checkContinuity(d);
  assert.ok(found.length === 2 && found.every((x) => x.quantity === 'acceleration'));
});
