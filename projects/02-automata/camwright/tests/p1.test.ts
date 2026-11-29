// AUT-FR-030 (P1 dragon), spec docs/specs/p1-dragon.md J2: the printed parts fit, clear
// each other at every 5° of shaft angle, turn the right way and pass every check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { meshReport, rect, type Loop } from '../core/index.ts';
import * as P from '../scripts/p1-parts.ts';

const design: P.Design = JSON.parse(readFileSync(new URL('../../designs/p1.json', import.meta.url), 'utf8'));
const motions = P.solve(design);
const c = design.plate.printClearance;
const z0 = design.shaftZ;
const by = (n: P.CamSpec['name']) => motions.find((m) => m.spec.name === n) as P.Motion;
const ANGLES = Array.from({ length: 72 }, (_, i) => 5 * i);

type Pt = { x: number; y: number };
const segDist = (p: Pt, q: Pt, a: Pt, b: Pt) => {
  const d = (u: Pt, v: Pt, w: Pt) => {
    const l = (w.x - v.x) ** 2 + (w.y - v.y) ** 2;
    const t = Math.max(0, Math.min(1, l ? ((u.x - v.x) * (w.x - v.x) + (u.y - v.y) * (w.y - v.y)) / l : 0));
    return Math.hypot(u.x - v.x - t * (w.x - v.x), u.y - v.y - t * (w.y - v.y));
  };
  return Math.min(d(p, a, b), d(q, a, b), d(a, p, q), d(b, p, q));
};
const inside = (p: Pt, poly: Pt[]) => {
  let inn = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inn = !inn;
  }
  return inn;
};
/** Smallest distance between two outlines in one plane; −1 when they overlap. */
const gap = (A: Pt[], B: Pt[]) => {
  if (A.some((p) => inside(p, B)) || B.some((p) => inside(p, A))) return -1;
  let m = Infinity;
  for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) m = Math.min(m, segDist(A[i], A[(i + 1) % A.length], B[j], B[(j + 1) % B.length]));
  return m;
};
/** Distance between two axis-aligned boxes [[x0, x1], [y0, y1], [z0, z1]]; a lower bound for the solids inside them. */
type Box = [number, number][];
const boxGap = (a: Box, b: Box) => Math.hypot(...a.map(([a0, a1], k) => Math.max(0, b[k][0] - a1, a0 - b[k][1])));
const range = (pts: Pt[], k: 'x' | 'y'): [number, number] => [Math.min(...pts.map((p) => p[k])), Math.max(...pts.map((p) => p[k]))];

test('J2: every cam and lever check passes and matches the spec table', () => {
  const table = { head: { pa: 24.2, rod: 61.7, deg: 16.7 }, wings: { pa: 14.1, rod: 84.6, deg: 20.0 }, tail: { pa: 15.3, rod: 58.5, deg: 20.6 } };
  for (const m of motions) {
    const t = table[m.spec.name];
    assert.ok(m.pressure.ok && m.undercut.ok && m.lever.ok, m.spec.name);
    assert.ok(Math.abs(m.pressure.maxAbsDeg - t.pa) < 0.05, `${m.spec.name} pressure ${m.pressure.maxAbsDeg}`);
    assert.ok(Math.abs(m.rodLength - t.rod) < 0.05, `${m.spec.name} rod ${m.rodLength}`);
    assert.ok(Math.abs(m.lever.maxDeg - t.deg) < 0.05 && Math.abs(m.lever.minDeg + t.deg) < 0.05, `${m.spec.name} lever`);
  }
  assert.deepEqual(new Set(design.cams.flatMap((k) => k.diagram.segments.flatMap((s) => (s.type === 'dwell' ? [] : [s.law])))).size, 3);
});

test('J2: each cam clears both guides and the base by at least 3 mm at every 5°', () => {
  for (const m of motions) {
    const outline = P.cam(m, design.plate.keying, c).outer;
    for (const a of ANGLES) {
      const [lo, hi] = range(P.placeCam(outline, z0, a), 'y');
      assert.ok(P.LOWER_GUIDE_Z - hi >= 3, `${m.spec.name} at ${a}°: ${P.LOWER_GUIDE_Z - hi} mm to the lower guide`);
      assert.ok(lo >= 3, `${m.spec.name} at ${a}°: ${lo} mm above the base`);
    }
  }
});

test("J2: each rod's lowest end stays at least 3 mm below the lower guide's underside", () => {
  for (const m of motions) {
    for (const a of ANGLES) {
      const low = P.tipZ(m, z0, a) - P.TIP_R;
      assert.ok(P.LOWER_GUIDE_Z - low >= 3, `${m.spec.name} at ${a}°: ${P.LOWER_GUIDE_Z - low} mm`);
    }
  }
});

test("J2: the wing rod's T-cap clears the body notch, hinge brackets, knuckles and pins by at least 3 mm", () => {
  const w = by('wings');
  for (const a of ANGLES) {
    const cz = P.tipZ(w, z0, a) + w.rodLength;
    const cap: Box = [[-P.CAP_END_X - 3, P.CAP_END_X + 3], [-3, 3], [cz - 3, cz + 3]];
    // In the notch: the walls are beside the cap, the floor below it.
    assert.ok(P.NOTCH_HALF - 3 >= 3, 'notch walls');
    assert.ok(cz - 3 - P.NOTCH_Z >= 3, `notch floor at ${a}°: ${cz - 3 - P.NOTCH_Z} mm`);
    for (const s of [1, -1]) {
      for (const sy of [1, -1]) {
        const ys = (r: readonly [number, number]): [number, number] => (sy > 0 ? [r[0], r[1]] : [-r[1], -r[0]]);
        const bx = range(P.bracket(0).outer.map((p) => ({ x: s * p.x, y: p.y })), 'x');
        const k = P.placeWing(P.knuckle().outer, w, a, s as 1 | -1);
        const pin: Box = [[s * P.HINGE_X - P.PIN_D / 2, s * P.HINGE_X + P.PIN_D / 2], ys([P.BRACKET_Y[0], P.KNUCKLE_Y[1]]), [P.HINGE_Z - P.PIN_D / 2, P.HINGE_Z + P.PIN_D / 2]];
        assert.ok(boxGap(cap, [bx, ys(P.BRACKET_Y), [P.BODY_TOP, P.HINGE_Z + 3]]) >= 3, `bracket at ${a}°`);
        assert.ok(boxGap(cap, [range(k, 'x'), ys(P.KNUCKLE_Y), range(k, 'y')]) >= 3, `knuckle at ${a}°`);
        assert.ok(boxGap(cap, pin) >= 3, `pin at ${a}°`);
      }
    }
  }
});

test('J2: every lever contact stays on its face with at least 1 mm to spare', () => {
  for (const m of motions) {
    const near = Math.min(...m.lever.contactMm);
    const far = Math.max(...m.lever.contactMm);
    assert.ok(near - m.face[0] >= 1 && m.face[1] - far >= 1, `${m.spec.name}: contact ${near} to ${far} on ${m.face}`);
  }
  // The face spans match the shipped outlines (spec: S2 may not change faces or pivot holes).
  const p = P.pivots(design);
  const flat = (l: Loop, z: number) => range(l.filter((q) => Math.abs(q.y - z) < 1e-9), 'x');
  assert.deepEqual(flat(P.HEAD_OUTLINE, p.head.z - 4).map((y) => p.head.y - y).sort((u, v) => u - v), by('head').face);
  assert.deepEqual(flat(P.TAIL_OUTLINE, p.tail.z - 4).map((y) => y - p.tail.y), by('tail').face);
  assert.equal(by('wings').face[0], P.WING_INNER_X - P.HINGE_X);
  // The wing's outer edge crosses the cap line (y = 0) at x = 58; the V-notch at the inner edge stays 1 mm short of the contact.
  assert.ok(range(P.WING_OUTLINE.filter((q) => Math.abs(q.y) < 1e-9 && q.x > 30), 'x')[0] - P.HINGE_X >= by('wings').face[1]);
  assert.ok(Math.min(...by('wings').lever.contactMm) - (P.WING_INNER_X + 1 - P.HINGE_X) >= 1);
});

test("J2: only the T-cap's round ends touch the wing face; the cap's bar stays under it", () => {
  const w = by('wings');
  const e = w.spec.lever.faceOffset;
  // Every 0.25 mm along every edge, not only the corners: a straight bar top has no corner to test.
  const outline = P.wingRod(w.rodLength).outer;
  const cap = outline.flatMap((q, j) => {
    const r = outline[(j + 1) % outline.length];
    const n = Math.max(1, Math.ceil(Math.hypot(r.x - q.x, r.y - q.y) / 0.25));
    return Array.from({ length: n }, (_, k) => ({ x: q.x + ((r.x - q.x) * k) / n, y: q.y + ((r.y - q.y) * k) / n }));
  }).filter((q) => q.x >= P.WING_INNER_X); // under the wing; inboard of its edge there is no face
  for (let i = 0; i < w.profile.samples.length; i += 4) {
    const t = (w.lever.angleDeg[i] * Math.PI) / 180;
    const n = { x: -Math.sin(t), y: Math.cos(t) }; // face normal, into the wing
    const base = z0 + w.profile.samples[i].pitchRadius;
    // Height of a point above the face line, which runs e below the hinge.
    const above = (q: Pt) => (q.x - P.HINGE_X) * n.x + (q.y + base - P.HINGE_Z) * n.y + e;
    for (const q of cap) {
      const end = Math.hypot(q.x - P.CAP_END_X, q.y - w.rodLength) < 3 + 1e-9;
      assert.ok(above(q) <= (end ? 1e-3 : -0.5), `sample ${i}: point (${q.x.toFixed(2)}, ${q.y.toFixed(2)}) is ${above(q).toFixed(3)} mm above the face`);
    }
  }
});

test('J2 (added in S2): levers and wings clear the frame, body and other rods by at least 2 mm at every 5°', () => {
  const p = P.pivots(design);
  const statics: Record<string, Pt[]> = {
    'crank-end upright': rect(P.UPRIGHT_IN, 0, P.UPRIGHT_IN + P.T, P.UPRIGHT_TOP),
    'far upright': rect(-P.UPRIGHT_IN - P.T, 0, -P.UPRIGHT_IN, P.UPRIGHT_TOP),
    'upper guide': rect(-P.UPRIGHT_IN - P.T, P.UPPER_GUIDE_Z, P.UPRIGHT_IN + P.T, P.UPPER_GUIDE_Z + P.T),
    'body spacer -y': rect(-25, P.BODY_SPACER.z0, -15, P.BODY_SPACER.z0 + 10),
    'body spacer +y': rect(15, P.BODY_SPACER.z0, 25, P.BODY_SPACER.z0 + 10),
  };
  for (const a of ANGLES) {
    const rods: Record<string, Pt[]> = {};
    for (const m of motions) {
      const tz = P.tipZ(m, z0, a);
      rods[m.spec.name] = rect(m.spec.y - 3, tz - 3, m.spec.y + 3, tz + m.rodLength + 3);
    }
    for (const n of ['head', 'tail'] as const) {
      const L = P.placeLever(P.lever(design, n).outer, { x: p[n].y, y: p[n].z }, by(n), a);
      for (const [k, s] of Object.entries({ ...statics, ...rods })) {
        if (k === n) continue;
        assert.ok(gap(L, s) >= 2, `${n} lever vs ${k} at ${a}°: ${gap(L, s).toFixed(2)} mm`);
      }
    }
    const W = P.placeWing(P.wingSection(), by('wings'), a, 1);
    assert.ok(gap(W, rect(P.BODY_IN, 120, P.BODY_IN + P.T, P.BODY_TOP)) >= 2, `wing vs body at ${a}°`);
    assert.ok(gap(W, P.bracket(0).outer) >= 2, `wing vs bracket at ${a}°`);
  }
});

test('J2: turning sense on the placed cam meshes (a mirrored cam fails this)', () => {
  // Tip-centre height of a round tip of radius r at X = 0, sitting on the placed outline.
  const tipOn = (pts: Pt[], r: number) => Math.max(...pts.filter((q) => Math.abs(q.x) < r).map((q) => q.y + Math.sqrt(r * r - q.x * q.x)));
  for (const n of ['head', 'tail'] as const) {
    const m = by(n);
    const part = P.p1Parts(design, motions, c).find((q) => q.name === `cam-${n}`) as P.Part;
    const mesh = P.partMesh(part);
    const face = mesh.flatMap((f) => f.filter((v) => v[2] === P.T)).map((v) => ({ x: v[0], y: v[1] }));
    for (const d of [0, 20, -20]) {
      const got = tipOn(P.placeCam(face, z0, m.spec.phaseDeg + d), P.TIP_R);
      const theta = (d + 360) % 360;
      const want = z0 + m.profile.samples[theta / m.profile.params.stepDeg].pitchRadius;
      assert.ok(Math.abs(got - want) < 0.02, `${n} at shaft ${m.spec.phaseDeg + d}°: tip at ${got.toFixed(3)}, want ${want.toFixed(3)}`);
    }
    // The big zero mark is straight up at shaft angle = phase.
    const mark = part.shape.holes[1];
    const centre = P.placeCam(mark, z0, m.spec.phaseDeg).reduce((s, q) => ({ x: s.x + q.x / mark.length, y: s.y + q.y / mark.length }), { x: 0, y: 0 });
    assert.ok(Math.abs(centre.x) < 1e-9 && centre.y > z0, `${n} zero mark at ${centre.x}, ${centre.y}`);
  }
  // A rise must follow the zero point: 20° past phase the head rod is up, 20° before it is not.
  assert.ok(by('head').profile.samples[40].s > 1 && by('head').profile.samples[680].s < 1e-9);
});

test('J2: every printed part is watertight and fits the 256 x 256 mm bed lying as exported', () => {
  for (const part of P.p1Parts(design, motions, c)) {
    const r = meshReport(P.partMesh(part));
    assert.equal(r.watertight, true, part.name);
    assert.ok(r.max[0] - r.min[0] <= 256 && r.max[1] - r.min[1] <= 256, `${part.name} footprint`);
    assert.ok(Math.abs(r.min[2]) < 1e-9, `${part.name} sits on the bed`);
    assert.ok(r.volume > 0, part.name);
  }
  const coupon = meshReport(P.partMesh({ name: 'fit-coupon', label: '', shape: P.coupon(design.plate.keying), count: 1, thickness: 4, make: 'extrude', note: '' }));
  assert.equal(coupon.watertight, true);
});
