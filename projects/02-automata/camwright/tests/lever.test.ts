// AUT-FR-016: swing and contact-angle check of a pivoted lever with a flat face,
// pushed by the round top end of a translating follower.
// Hand values come from projects/02-automata/docs/specs/p1-dragon.md, J1 and Design.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  centredRodLength,
  DEFAULT_LEVER_CONTACT_LIMIT_DEG,
  type Diagram,
  type Lever,
  leverMotion,
  synthesize,
} from '../core/index.ts';

const DEG = Math.PI / 180;

// A cam that never lifts: pitch radius Rb + rf = 30 mm at every sample.
const still = synthesize({ segments: [{ type: 'dwell', spanDeg: 360 }] }, { baseRadius: 27, tipRadius: 3 });
const PITCH = 30;

/** A lever whose rod top centre sits w mm above the pivot (shaftZ = 0). */
function leverAt(w: number, rest: Omit<Lever, 'pivotZ' | 'rodLength'>): Lever {
  return { ...rest, pivotZ: 100, rodLength: 100 + w - PITCH };
}

function near(actual: number, expected: number, tol: number, what: string) {
  assert.ok(Math.abs(actual - expected) <= tol, `${what}: ${actual}, expected ${expected} ± ${tol}`);
}

test('AUT-FR-016: with faceOffset + topRadius = 0, rod top at pivot height gives 0°', () => {
  const r = leverMotion(still, 0, leverAt(0, { a: 10, faceOffset: 0, topRadius: 0 }));
  assert.equal(r.angleDeg.length, still.samples.length);
  for (const phi of r.angleDeg) near(phi, 0, 1e-9, 'lever angle');
  near(r.swingDeg, 0, 1e-9, 'swing');
  assert.ok(r.ok);
});

test('AUT-FR-016: rod top 10 mm above the pivot with a = 10 mm gives 45°', () => {
  const r = leverMotion(still, 0, leverAt(10, { a: 10, faceOffset: 0, topRadius: 0 }));
  near(r.angleDeg[0], 45, 1e-9, 'lever angle');
  near(r.maxContactDeg, 45, 1e-9, 'contact angle');
  // Face through the pivot and the contact point: contact is √(10² + 10²) mm along the face.
  near(r.contactMm[0], Math.SQRT2 * 10, 1e-9, 'contact distance');
  // 45° is over the 30° default.
  assert.equal(r.ok, false);
  assert.equal(r.overLimitDeg.length, still.samples.length);
});

test('AUT-FR-016: with k = 7 mm, rod top centre 7 mm below the pivot gives 0°', () => {
  const r = leverMotion(still, 0, leverAt(-7, { a: 10, faceOffset: 4, topRadius: 3 }));
  near(r.angleDeg[0], 0, 1e-9, 'lever angle');
  // Level face: the contact point is straight above the rod axis, a = 10 mm from under the pivot.
  near(r.contactMm[0], 10, 1e-9, 'contact distance');
});

test('AUT-FR-016: a limit of 20° flags a 22° sample; the default limit is 30°', () => {
  assert.equal(DEFAULT_LEVER_CONTACT_LIMIT_DEG, 30);
  // k = 0: φ = 90° − atan2(a, w), so w = a / tan 68° gives 22°.
  const base = { a: 10, faceOffset: 0, topRadius: 0 };
  const w = 10 / Math.tan(68 * DEG);
  const byDefault = leverMotion(still, 0, leverAt(w, base));
  near(byDefault.maxContactDeg, 22, 1e-9, 'contact angle');
  assert.equal(byDefault.ok, true);
  assert.deepEqual(byDefault.overLimitDeg, []);
  const strict = leverMotion(still, 0, { ...leverAt(w, base), limitDeg: 20 });
  assert.equal(strict.ok, false);
  assert.equal(strict.overLimitDeg.length, still.samples.length);
  assert.equal(strict.overLimitDeg[1], still.samples[1].thetaDeg);
});

test('AUT-FR-016: only the samples over the limit are flagged, by cam angle', () => {
  const rise: Diagram = {
    segments: [
      { type: 'rise', law: 'cycloidal', spanDeg: 180, lift: 10 },
      { type: 'return', law: 'cycloidal', spanDeg: 180, lift: 10 },
    ],
  };
  const p = synthesize(rise, { baseRadius: 27, tipRadius: 3 });
  // Rod top 5 mm below the pivot at s = 0 and 5 mm above at s = 10; k = 0, a = 10.
  const r = leverMotion(p, 0, leverAt(-5, { a: 10, faceOffset: 0, topRadius: 0, limitDeg: 20 }));
  near(r.minDeg, -90 + Math.atan2(10, 5) / DEG, 1e-9, 'smallest angle');
  near(r.maxDeg, 90 - Math.atan2(10, 5) / DEG, 1e-9, 'largest angle');
  near(r.swingDeg, 2 * (90 - Math.atan2(10, 5) / DEG), 1e-9, 'swing');
  assert.ok(r.overLimitDeg.length > 0 && r.overLimitDeg.length < p.samples.length);
  for (let i = 0; i < p.samples.length; i++) {
    const flagged = r.overLimitDeg.includes(p.samples[i].thetaDeg);
    assert.equal(flagged, Math.abs(r.angleDeg[i]) > 20, `sample at ${p.samples[i].thetaDeg}°`);
  }
});

test('AUT-FR-016: refuses a ≤ 0, an unreachable face and the wrong branch', () => {
  assert.throws(() => leverMotion(still, 0, leverAt(0, { a: 0, faceOffset: 0, topRadius: 0 })), RangeError);
  // √(a² + w²) = 3 mm < k = 7 mm: the rod end cannot touch the face.
  assert.throws(() => leverMotion(still, 0, leverAt(0, { a: 3, faceOffset: 4, topRadius: 3 })), RangeError);
  // k = 0, w = 30, a = 10: φ = 71.6°, beyond 60°.
  assert.throws(() => leverMotion(still, 0, leverAt(30, { a: 10, faceOffset: 0, topRadius: 0 })), RangeError);
});

test('AUT-FR-016: centredRodLength makes the largest and smallest angles equal and opposite', () => {
  const nod: Diagram = {
    segments: [
      { type: 'rise', law: 'polynomial-345', spanDeg: 40, lift: 6 },
      { type: 'dwell', spanDeg: 60 },
      { type: 'return', law: 'polynomial-345', spanDeg: 40, lift: 6 },
      { type: 'dwell', spanDeg: 40 },
      { type: 'rise', law: 'polynomial-345', spanDeg: 40, lift: 6 },
      { type: 'dwell', spanDeg: 60 },
      { type: 'return', law: 'polynomial-345', spanDeg: 40, lift: 6 },
      { type: 'dwell', spanDeg: 40 },
    ],
  };
  const p = synthesize(nod, { baseRadius: 30, tipRadius: 3 });
  const lever = { a: 10, pivotZ: 150, faceOffset: 4, topRadius: 3 };
  const rodLength = centredRodLength(p, 45, lever);
  const r = leverMotion(p, 45, { ...lever, rodLength });
  near(r.maxDeg + r.minDeg, 0, 0.01, 'largest + smallest angle');
});

// The three P1 dragon motions, against the spec's design table (camwright, 2026-11-29).
const P1 = [
  {
    name: 'head nod',
    base: 30,
    lever: { a: 10, pivotZ: 150, faceOffset: 4, topRadius: 3 },
    rod: 61.7,
    angle: 16.7,
    diagram: {
      segments: [1, 2].flatMap(() => [
        { type: 'rise', law: 'polynomial-345', spanDeg: 40, lift: 6 },
        { type: 'dwell', spanDeg: 60 },
        { type: 'return', law: 'polynomial-345', spanDeg: 40, lift: 6 },
        { type: 'dwell', spanDeg: 40 },
      ]),
    } as Diagram,
  },
  {
    name: 'wing flap',
    base: 25,
    lever: { a: 11, pivotZ: 168, faceOffset: 3, topRadius: 3 },
    rod: 84.6,
    angle: 20.0,
    diagram: {
      segments: [1, 2].flatMap(() => [
        { type: 'rise', law: 'simple-harmonic', spanDeg: 90, lift: 8 },
        { type: 'return', law: 'simple-harmonic', spanDeg: 90, lift: 8 },
      ]),
    } as Diagram,
  },
  {
    name: 'tail lift',
    base: 25,
    lever: { a: 16, pivotZ: 145, faceOffset: 4, topRadius: 3 },
    rod: 58.5,
    angle: 20.6,
    diagram: {
      segments: [
        { type: 'rise', law: 'cycloidal', spanDeg: 150, lift: 12 },
        { type: 'dwell', spanDeg: 30 },
        { type: 'return', law: 'cycloidal', spanDeg: 150, lift: 12 },
        { type: 'dwell', spanDeg: 30 },
      ],
    } as Diagram,
  },
];

for (const m of P1) {
  test(`AUT-FR-016: P1 ${m.name} matches the spec table (rod ${m.rod} mm, ±${m.angle}°)`, () => {
    const p = synthesize(m.diagram, { baseRadius: m.base, tipRadius: 3 });
    const rodLength = centredRodLength(p, 45, m.lever);
    near(rodLength, m.rod, 0.05, 'rod length');
    const r = leverMotion(p, 45, { ...m.lever, rodLength });
    near(r.maxDeg, m.angle, 0.05, 'largest angle');
    near(r.minDeg, -m.angle, 0.05, 'smallest angle');
    assert.ok(r.ok, 'under the 30° default');
  });
}
