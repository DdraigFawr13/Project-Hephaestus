// AUT-NFR-003: analytical checks for each motion law. Expected values come from the
// law definitions (charter section 5; Norton ch. 3), not from this code's output.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DiagramError, type Diagram, evaluate, lawKinematics, MOTION_LAWS, validateDiagram } from '../core/index.ts';

const H = 20; // mm
const BETA = (120 * Math.PI) / 180; // rad
const TOL = 1e-9; // mm; O-1 asks for 0.01 mm

for (const law of MOTION_LAWS) {
  test(`${law}: displacement is 0 at the start, h/2 at the midpoint and h at the end`, () => {
    assert.ok(Math.abs(lawKinematics(law, 0, H, BETA).s - 0) < TOL);
    assert.ok(Math.abs(lawKinematics(law, 0.5, H, BETA).s - H / 2) < TOL);
    assert.ok(Math.abs(lawKinematics(law, 1, H, BETA).s - H) < TOL);
  });

  test(`${law}: velocity and acceleration match central differences of displacement`, () => {
    const du = 1e-5;
    for (const u of [0.1, 0.25, 0.4, 0.6, 0.9]) {
      const k = lawKinematics(law, u, H, BETA);
      const sp = lawKinematics(law, u + du, H, BETA);
      const sm = lawKinematics(law, u - du, H, BETA);
      const dTheta = du * BETA;
      assert.ok(Math.abs((sp.s - sm.s) / (2 * dTheta) - k.v) < 1e-5, `v at u=${u}`);
      assert.ok(Math.abs((sp.v - sm.v) / (2 * dTheta) - k.a) < 1e-4, `a at u=${u}`);
    }
  });
}

for (const law of ['cycloidal', 'polynomial-345'] as const) {
  test(`${law}: velocity and acceleration are 0 at both segment ends`, () => {
    for (const u of [0, 1]) {
      const k = lawKinematics(law, u, H, BETA);
      assert.ok(Math.abs(k.v) < TOL, `v at u=${u} is ${k.v}`);
      assert.ok(Math.abs(k.a) < TOL, `a at u=${u} is ${k.a}`);
    }
  });
}

test('simple-harmonic: velocity is 0 at both ends; acceleration is ±π²h/(2β²) there', () => {
  const aEnd = (Math.PI ** 2 * H) / (2 * BETA ** 2);
  const k0 = lawKinematics('simple-harmonic', 0, H, BETA);
  const k1 = lawKinematics('simple-harmonic', 1, H, BETA);
  assert.ok(Math.abs(k0.v) < TOL && Math.abs(k1.v) < TOL);
  assert.ok(Math.abs(k0.a - aEnd) < TOL && Math.abs(k1.a + aEnd) < TOL);
});

test('peak velocities match the textbook coefficients (h/β times 1.5708, 2, 1.875)', () => {
  const expected = { 'simple-harmonic': Math.PI / 2, cycloidal: 2, 'polynomial-345': 1.875 };
  for (const law of MOTION_LAWS) {
    const v = lawKinematics(law, 0.5, H, BETA).v;
    assert.ok(Math.abs(v - (expected[law] * H) / BETA) < TOL, law);
  }
});

const example: Diagram = {
  segments: [
    { type: 'rise', law: 'cycloidal', spanDeg: 120, lift: 20 },
    { type: 'dwell', spanDeg: 60 },
    { type: 'return', law: 'cycloidal', spanDeg: 120, lift: 20 },
    { type: 'dwell', spanDeg: 60 },
  ],
};

test('a full diagram rises, dwells at the top, returns and dwells at the bottom', () => {
  assert.equal(evaluate(example, 0).s, 0);
  assert.ok(Math.abs(evaluate(example, 60).s - 10) < TOL);
  assert.ok(Math.abs(evaluate(example, 150).s - 20) < TOL);
  assert.ok(Math.abs(evaluate(example, 240).s - 10) < TOL);
  assert.ok(Math.abs(evaluate(example, 330).s) < TOL);
  assert.ok(evaluate(example, 240).v < 0, 'return segment moves down');
  assert.ok(Math.abs(evaluate(example, 420).s - evaluate(example, 60).s) < TOL, 'wraps at 360°');
});

test('AUT-FR-002: rejects spans that do not sum to 360° and a non-zero net lift', () => {
  validateDiagram(example);
  assert.throws(
    () => validateDiagram({ segments: [...example.segments.slice(0, 3), { type: 'dwell', spanDeg: 50 }] }),
    (e: unknown) => e instanceof DiagramError && /sum to 350°/.test(e.message),
  );
  assert.throws(
    () =>
      validateDiagram({
        segments: [example.segments[0], example.segments[1], { type: 'return', law: 'cycloidal', spanDeg: 120, lift: 15 }, example.segments[3]],
      }),
    (e: unknown) => e instanceof DiagramError && /Net lift over one revolution is 5 mm/.test(e.message),
  );
  assert.throws(() => validateDiagram({ segments: [] }), DiagramError);
});
