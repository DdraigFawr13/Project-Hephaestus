// P1 dragon (AUT-FR-030): every printed part, placed in assembly coordinates, for the
// STL files (AUT-FR-026), the paper template (AUT-FR-023) and the assembly drawing.
// Spec: projects/02-automata/docs/specs/p1-dragon.md, section Design.
//
// Assembly coordinates (mm): base top at z = 0, shaft along y at z = SHAFT_Z, cams on
// x = 0 at y = −40 (head), 0 (wings), +40 (tail), crank on the +y end. Plates are 6 mm.
// Seen from the crank end the crank turns anticlockwise and the shaft angle grows. Each
// cam's modelled +z face points at the crank, so cam-frame (xc, yc) turned by the shaft
// angle α sits at X = −xc', Z = SHAFT_Z + yc'.

import {
  type CamProfile,
  camPlate,
  centredRodLength,
  checkPressureAngle,
  checkUndercut,
  circle,
  type Diagram,
  dShape,
  type Keying,
  leverMotion,
  type LeverReport,
  type Loop,
  rect,
  type Shape,
  synthesize,
  arc,
  type Mark,
  type TemplatePart,
  extrude,
  type Facet,
  meshReport,
  permuteAxes,
  translateMesh,
} from '../core/index.ts';
import { extrudeBlind, roundEndRod } from './p1-mesh.ts';

export const T = 6; // plate thickness
export const TIP_R = 3; // pin tip and rod top radius (D-03)
export const BAR = 6; // rod section
export const UPRIGHT_IN = 60; // upright inner faces at y = ±60, outer at ±66
export const UPRIGHT_HALF_W = 20;
/** Uprights stop at the upper guide's top, so the tail lever clears them; that guide's tabs sit in open slots. */
export const UPRIGHT_TOP = 120;
export const LOWER_GUIDE_Z = 88; // underside; the guide is 88 to 94
export const UPPER_GUIDE_Z = 114; // underside; the guide is 114 to 120
export const GUIDE_HALF_W = 15;
export const GUIDE_TAB_HALF_W = 8;
export const BASE = { x: 50, y: 70 };
export const SHAFT_LENGTH = 146;
export const SPACER_D = 12;
/** Spacer lengths: the outer ones are 0.5 mm short of the 17 mm gap, for 1 mm of end play in all. */
export const SPACERS = { short: 16.5, long: 34 };
export const CRANK_THROW = 35;
export const HANDLE = { diameter: 6, length: 25 };
export const RUNNING_HOLE = 6.5; // charter section 5: 6 mm shafts in 6.5 mm clearance holes
/** Hook hole for a rubber band, the fallback return (spec, Risks). */
export const HOOK_D = 3;

// Body: two sides in y-z planes at x = ±(BODY_IN to BODY_IN + T), a 7.0 mm gap between.
export const BODY_IN = 3.5;
export const BODY_TOP = 162;
/** Notch in the body's top edge for the wing rod's T-cap: y ±NOTCH_HALF, down to NOTCH_Z. */
export const NOTCH_HALF = 6;
export const NOTCH_Z = 151;
export const PIN_D = 1.75; // PLA filament
export const PIN_HOLE = 2.0; // nominal; running holes add the print clearance per side
export const BLIND_DEPTH = 4;
export const BODY_SPACER = { size: 10, z0: 125 };

// Wings: hinge pins along y at (x ±HINGE_X, z HINGE_Z).
export const HINGE_X = 6;
export const HINGE_Z = 168;
export const WING_T = 4;
export const WING_INNER_X = 13; // 7 mm out from the hinge, so the wing's inner edge clears the body top and brackets
export const BRACKET_Y = [6, 10] as const; // y range of each hinge bracket, both signs
export const KNUCKLE_Y = [10.5, 14.5] as const;
export const CAP_END_X = 17; // T-cap end centres at x = ±17
export const LEG_TAB = [17, 23] as const; // body-foot tabs into the upper guide, y both signs

export type DKeying = Extract<Keying, { kind: 'd-flat' }>;

export interface LeverSpec {
  a: number;
  pivotZ: number;
  faceOffset: number;
  topRadius: number;
}

export interface CamSpec {
  name: 'head' | 'wings' | 'tail';
  y: number;
  phaseDeg: number;
  baseRadius: number;
  diagram: Diagram;
  lever: LeverSpec;
}

export interface Design {
  name: string;
  tipRadius: number;
  shaftZ: number;
  plate: { thickness: number; keying: DKeying; printClearance: number };
  cams: CamSpec[];
}

/** One motion, solved: cam profile, checks, rod length and lever report. */
export interface Motion {
  spec: CamSpec;
  profile: CamProfile;
  pressure: ReturnType<typeof checkPressureAngle>;
  undercut: ReturnType<typeof checkUndercut>;
  rodLength: number;
  lever: LeverReport;
  /** Face span along the face from the point under the pivot, mm: [near end, far end]. */
  face: [number, number];
  /** +1 when the lever's heavy side is toward +y (or +x for a wing), −1 toward −y. */
  side: 1 | -1;
}

/** Face spans, from the lever outlines below: head y −26 to −45 from the pivot at −30, tail y 20 to 60 from 24, wing x 12 to 58 from 6. */
const FACES: Record<CamSpec['name'], { face: [number, number]; side: 1 | -1 }> = {
  head: { face: [-4, 15], side: -1 },
  wings: { face: [WING_INNER_X - HINGE_X, 58 - HINGE_X], side: 1 },
  tail: { face: [-4, 36], side: 1 },
};

export function solve(design: Design): Motion[] {
  return design.cams.map((spec) => {
    const profile = synthesize(spec.diagram, { baseRadius: spec.baseRadius, tipRadius: design.tipRadius });
    const rodLength = centredRodLength(profile, design.shaftZ, spec.lever);
    return {
      spec,
      profile,
      pressure: checkPressureAngle(profile),
      undercut: checkUndercut(profile),
      rodLength,
      lever: leverMotion(profile, design.shaftZ, { ...spec.lever, rodLength }),
      ...FACES[spec.name],
    };
  });
}

/** Profile sample index for a shaft angle: cam angle = shaft angle − phase. */
export function sampleAt(m: Motion, shaftDeg: number): number {
  const step = m.profile.params.stepDeg;
  const n = m.profile.samples.length;
  return ((Math.round((shaftDeg - m.spec.phaseDeg) / step) % n) + n) % n;
}

/** Height of the rod's cam-end tip centre at a shaft angle. */
export function tipZ(m: Motion, shaftZ: number, shaftDeg: number): number {
  return shaftZ + m.profile.samples[sampleAt(m, shaftDeg)].pitchRadius;
}

export function leverAngle(m: Motion, shaftDeg: number): number {
  return m.lever.angleDeg[sampleAt(m, shaftDeg)];
}

// ---------------------------------------------------------------- frame

const square = (half: number, cx = 0, cy = 0): Loop => rect(cx - half, cy - half, cx + half, cy + half);

/** Upright, in its x-z plane: shaft running hole, two guide-tab slots, two tabs into the base. */
export function upright(c: number, shaftZ: number): Shape {
  const w = UPRIGHT_HALF_W;
  const outer: Loop = [
    { x: -w, y: 0 },
    { x: -15, y: 0 },
    { x: -15, y: -T },
    { x: -5, y: -T },
    { x: -5, y: 0 },
    { x: 5, y: 0 },
    { x: 5, y: -T },
    { x: 15, y: -T },
    { x: 15, y: 0 },
    { x: w, y: 0 },
    { x: w, y: UPRIGHT_TOP },
    // Open slot for the upper guide's tab.
    { x: GUIDE_TAB_HALF_W + c, y: UPRIGHT_TOP },
    { x: GUIDE_TAB_HALF_W + c, y: UPPER_GUIDE_Z - c },
    { x: -GUIDE_TAB_HALF_W - c, y: UPPER_GUIDE_Z - c },
    { x: -GUIDE_TAB_HALF_W - c, y: UPRIGHT_TOP },
    { x: -w, y: UPRIGHT_TOP },
  ];
  const slot = (z: number) => rect(-GUIDE_TAB_HALF_W - c, z - c, GUIDE_TAB_HALF_W + c, z + T + c);
  return { outer, holes: [circle(RUNNING_HOLE / 2 + c, 0, shaftZ), slot(LOWER_GUIDE_Z)] };
}

/** Guide, in its x-y plane: rod holes at y = −40, 0, +40, tabs into both uprights. The upper one also takes the body feet. */
export function guide(c: number, upper: boolean): Shape {
  const h = UPRIGHT_IN;
  const g = GUIDE_HALF_W;
  const t = GUIDE_TAB_HALF_W;
  const outer: Loop = [
    { x: -g, y: -h },
    { x: -t, y: -h },
    { x: -t, y: -h - T },
    { x: t, y: -h - T },
    { x: t, y: -h },
    { x: g, y: -h },
    { x: g, y: h },
    { x: t, y: h },
    { x: t, y: h + T },
    { x: -t, y: h + T },
    { x: -t, y: h },
    { x: -g, y: h },
  ];
  const holes = [-40, 0, 40].map((y) => square(BAR / 2 + c, 0, y));
  if (upper) {
    for (const sx of [1, -1]) {
      for (const sy of [1, -1]) {
        const [x0, x1] = sx > 0 ? [BODY_IN, BODY_IN + T] : [-BODY_IN - T, -BODY_IN];
        const [y0, y1] = sy > 0 ? [LEG_TAB[0], LEG_TAB[1]] : [-LEG_TAB[1], -LEG_TAB[0]];
        holes.push(rect(x0 - c, y0 - c, x1 + c, y1 + c));
      }
    }
  }
  return { outer, holes };
}

export function base(c: number): Shape {
  const slots: Loop[] = [];
  for (const sy of [1, -1]) {
    for (const [x0, x1] of [
      [-15, -5],
      [5, 15],
    ]) {
      const y0 = sy > 0 ? UPRIGHT_IN : -UPRIGHT_IN - T;
      slots.push(rect(x0 - c, y0 - c, x1 + c, y0 + T + c));
    }
  }
  slots.push(circle(HOOK_D / 2, 30, 0));
  return { outer: rect(-BASE.x, -BASE.y, BASE.x, BASE.y), holes: slots };
}

export function crank(keying: DKeying, c: number): Shape {
  const r = 7;
  const outer: Loop = [...arc(0, 0, r, Math.PI, 2 * Math.PI), ...arc(0, CRANK_THROW, r, 0, Math.PI)];
  return { outer, holes: [dShape(keying, c), circle(HANDLE.diameter / 2 + c, 0, CRANK_THROW)] };
}

export function collar(keying: DKeying, c: number): Shape {
  return { outer: circle(8), holes: [dShape(keying, c)] };
}

export function spacer(keying: DKeying, c: number): Shape {
  return { outer: circle(SPACER_D / 2), holes: [dShape(keying, c)] };
}

/** Cam plate, outline turned by −phase; big mark = θ 0°, small mark = θ 90°. */
export function cam(m: Motion, keying: DKeying, c: number): Shape {
  const r = m.spec.baseRadius - 7;
  return camPlate(m.profile, {
    keying,
    clearance: c,
    phaseDeg: m.spec.phaseDeg,
    marks: [
      { angleDeg: 0, radius: r, diameter: 3 },
      { angleDeg: 90, radius: r, diameter: 1.5 },
    ],
  });
}

// ---------------------------------------------------------------- rods

/** Wing rod in its x-z frame: cam-end tip centre at the origin, T-cap end centres at (±17, L). */
export function wingRod(length: number): Shape {
  const r = TIP_R;
  const L = length;
  const e = CAP_END_X;
  // The cap's bar is r tall and its top runs at z = L, below the end circles' tops, so a
  // tilted wing touches only the round ends.
  const outer: Loop = [
    ...arc(0, 0, r, Math.PI, 2 * Math.PI),
    { x: r, y: L - r },
    ...arc(e, L, r, -Math.PI / 2, Math.PI),
    ...arc(-e, L, r, 0, (3 * Math.PI) / 2),
    { x: -r, y: L - r },
  ];
  return { outer, holes: [] };
}

// ---------------------------------------------------------------- body and levers

/** Body side outline in (y, z): the spec's starting outline, feet tabs and the T-cap notch. */
export function bodyOutline(): Loop {
  const [t0, t1] = LEG_TAB;
  return [
    { x: -34, y: 140 },
    { x: -30, y: 132 },
    { x: -24, y: 128 },
    { x: -24, y: 120 },
    { x: -t1, y: 120 },
    { x: -t1, y: UPPER_GUIDE_Z },
    { x: -t0, y: UPPER_GUIDE_Z },
    { x: -t0, y: 120 },
    { x: -16, y: 120 },
    { x: -16, y: 128 },
    { x: 16, y: 128 },
    { x: 16, y: 120 },
    { x: t0, y: 120 },
    { x: t0, y: UPPER_GUIDE_Z },
    { x: t1, y: UPPER_GUIDE_Z },
    { x: t1, y: 120 },
    { x: 24, y: 120 },
    { x: 24, y: 128 },
    { x: 30, y: 132 },
    { x: 34, y: 140 },
    { x: 34, y: 152 },
    { x: 26, y: 160 },
    { x: 10, y: BODY_TOP },
    { x: NOTCH_HALF, y: BODY_TOP },
    { x: NOTCH_HALF, y: NOTCH_Z },
    { x: -NOTCH_HALF, y: NOTCH_Z },
    { x: -NOTCH_HALF, y: BODY_TOP },
    { x: -10, y: BODY_TOP },
    { x: -26, y: 158 },
    { x: -34, y: 152 },
  ];
}

/** Pivot centres (y, z) of the head and tail levers, from the design. */
export function pivots(design: Design): { head: { y: number; z: number }; tail: { y: number; z: number } } {
  const at = (name: 'head' | 'tail', side: number) => {
    const s = design.cams.find((k) => k.name === name);
    if (!s) throw new Error(`The design has no ${name} cam.`);
    return { y: s.y - side * s.lever.a, z: s.lever.pivotZ };
  };
  return { head: at('head', -1), tail: at('tail', 1) };
}

/**
 * One body side, as printed: the (y, z) outline, mirrored in y for the −x side, so that
 * the blind pivot holes always open on the bed face, which is the inner face.
 */
export function bodySide(design: Design, c: number, mirrored: boolean): { shape: Shape; blind: Loop[] } {
  const m = (l: Loop) => (mirrored ? l.map((p) => ({ x: -p.x, y: p.y })) : l);
  const p = pivots(design);
  const blind = [p.head, p.tail].map((q) => m(circle(PIN_HOLE / 2 + c, q.y, q.z)));
  return { shape: { outer: m(bodyOutline()), holes: [] }, blind };
}

export const HEAD_OUTLINE: Loop = [
  [-26, 146],
  [-45, 146],
  [-55, 150],
  [-66, 152],
  [-74, 156],
  [-74, 160],
  [-64, 164],
  [-70, 168],
  [-60, 172],
  [-50, 172],
  [-44, 166],
  [-36, 160],
  [-28, 158],
  [-25, 153],
].map(([x, y]) => ({ x, y }));

export const TAIL_OUTLINE: Loop = [
  [20, 141],
  [60, 141],
  [78, 145],
  [90, 152],
  [100, 148],
  [98, 160],
  [88, 158],
  [74, 151],
  [54, 150],
  [32, 152],
  [20, 148],
].map(([x, y]) => ({ x, y }));

/** Head or tail lever plate in (y, z): pivot hole for the glued pin, and a hook hole (the head's doubles as its eye). */
export function lever(design: Design, name: 'head' | 'tail'): Shape {
  const p = pivots(design)[name];
  const hook = name === 'head' ? { y: -56, z: 163 } : { y: 72, z: 147 };
  return {
    outer: name === 'head' ? HEAD_OUTLINE : TAIL_OUTLINE,
    holes: [circle(PIN_HOLE / 2, p.y, p.z), circle(HOOK_D / 2, hook.y, hook.z)],
  };
}

/** The +x wing in (x, y); the −x wing is the same plate turned over. */
export const WING_OUTLINE: Loop = [
  [WING_INNER_X, -20],
  [30, -26],
  [55, -22],
  [78, -6],
  [70, 4],
  [58, 0],
  [52, 14],
  [40, 8],
  [30, 22],
  [20, 17],
  [WING_INNER_X, 20],
  // A 1 mm V-notch marks the middle of the inner edge, for lining up the knuckles.
  [WING_INNER_X, 1],
  [WING_INNER_X + 1, 0],
  [WING_INNER_X, -1],
].map(([x, y]) => ({ x, y }));

export function wing(): Shape {
  return { outer: WING_OUTLINE, holes: [circle(HOOK_D / 2, 40, -10)] };
}

/** Knuckle in (x, z) for the +x wing: wraps the hinge pin (glued) and is glued on the wing top. */
export function knuckle(): Shape {
  const r = 3;
  const top = HINGE_Z + WING_T; // wing top at rest is HINGE_Z + 1
  const outer: Loop = [
    ...arc(HINGE_X, HINGE_Z, r, Math.PI, 2 * Math.PI),
    { x: HINGE_X + r, y: HINGE_Z + 1 },
    { x: 22, y: HINGE_Z + 1 },
    { x: 22, y: top },
    { x: HINGE_X - r, y: top },
  ];
  return { outer, holes: [circle(PIN_HOLE / 2, HINGE_X, HINGE_Z)] };
}

/** Hinge bracket in (x, z) for the +x side: stands on the body top, running hole for the pin. */
export function bracket(c: number): Shape {
  const r = 3;
  const outer: Loop = [
    { x: HINGE_X - r, y: BODY_TOP },
    { x: HINGE_X + r, y: BODY_TOP },
    ...arc(HINGE_X, HINGE_Z, r, 0, Math.PI),
  ];
  return { outer, holes: [circle(PIN_HOLE / 2 + c, HINGE_X, HINGE_Z)] };
}

// ---------------------------------------------------------------- coupon

/**
 * Fit test coupon (charter risk "printed parts shrink or fit tightly"): four D-bores and
 * four square rod holes at clearances 0.1 to 0.4 mm, marked by 1 to 4 dots, four pin holes
 * of 1.9, 2.0, 2.1 and 2.2 mm for the filament pins, and a 7.0 mm slot like the body gap.
 */
export const COUPON_CLEARANCES = [0.1, 0.2, 0.3, 0.4];
export const COUPON_PIN_HOLES = [1.9, 2.0, 2.1, 2.2];

export function coupon(keying: DKeying): Shape {
  const holes: Loop[] = [];
  COUPON_CLEARANCES.forEach((c, i) => {
    const x = -27 + 18 * i;
    holes.push(dShape(keying, c, x, 4));
    holes.push(square(BAR / 2 + c, x, -9));
    for (let k = 0; k <= i; k++) holes.push(circle(0.8, x - 4.5 + 3 * k, 14));
  });
  COUPON_PIN_HOLES.forEach((d, i) => holes.push(circle(d / 2, -30 + 7 * i, -22)));
  holes.push(rect(2, -25.5, 30, -18.5));
  return { outer: rect(-37, -30, 37, 18), holes };
}

// ---------------------------------------------------------------- parts list

export type Make = 'extrude' | 'standing' | 'shaft' | 'blind' | 'round-rod';

export interface Part {
  name: string;
  label: string;
  shape: Shape;
  count: number;
  /** Extrusion length in mm (plate thickness, peg, spacer or shaft length). */
  thickness: number;
  make: Make;
  blind?: Loop[];
  /** For the round-end rods: tip-centre to top-centre length. */
  rodLength?: number;
  /** Shown in the README parts table. */
  note: string;
}

export function p1Parts(design: Design, motions: Motion[], c: number): Part[] {
  const k = design.plate.keying;
  const by = (n: CamSpec['name']) => {
    const m = motions.find((q) => q.spec.name === n);
    if (!m) throw new Error(`No ${n} motion.`);
    return m;
  };
  const left = bodySide(design, c, true);
  const right = bodySide(design, c, false);
  const camPart = (n: CamSpec['name'], label: string): Part => ({
    name: `cam-${n}`,
    label,
    shape: cam(by(n), k, c),
    count: 1,
    thickness: T,
    make: 'extrude',
    note: `Cam, phase ${by(n).spec.phaseDeg}°. Big hole = cam 0°, small hole = cam 90°`,
  });
  return [
    { name: 'base', label: 'Base', shape: base(c), count: 1, thickness: T, make: 'extrude', note: 'Base, 100 x 140 mm, with a 3 mm hook hole' },
    { name: 'upright', label: 'Upright', shape: upright(c, design.shaftZ), count: 2, thickness: T, make: 'extrude', note: 'Frame ends' },
    { name: 'guide-lower', label: 'Lower guide', shape: guide(c, false), count: 1, thickness: T, make: 'extrude', note: 'Rod guide, 88 to 94 mm up' },
    { name: 'guide-upper', label: 'Upper guide', shape: guide(c, true), count: 1, thickness: T, make: 'extrude', note: 'Rod guide with 4 slots for the body feet, 114 to 120 mm up' },
    { name: 'shaft', label: 'D-shaft', shape: { outer: dShape(k, 0), holes: [] }, count: 1, thickness: SHAFT_LENGTH, make: 'shaft', note: `D-shaft, ${SHAFT_LENGTH} mm, prints lying on its flat` },
    camPart('head', 'Head cam'),
    camPart('wings', 'Wing cam'),
    camPart('tail', 'Tail cam'),
    { name: 'spacer-short', label: 'Short spacer', shape: spacer(k, c), count: 2, thickness: SPACERS.short, make: 'standing', note: `Shaft spacer, ${SPACERS.short} mm, prints standing` },
    { name: 'spacer-long', label: 'Long spacer', shape: spacer(k, c), count: 2, thickness: SPACERS.long, make: 'standing', note: `Shaft spacer, ${SPACERS.long} mm, prints standing` },
    { name: 'crank', label: 'Crank', shape: crank(k, c), count: 1, thickness: T, make: 'extrude', note: 'Crank arm, D-bore' },
    { name: 'collar', label: 'Collar', shape: collar(k, c), count: 1, thickness: T, make: 'extrude', note: 'Stops the shaft sliding out, D-bore' },
    { name: 'handle', label: 'Handle peg', shape: { outer: circle(HANDLE.diameter / 2), holes: [] }, count: 1, thickness: HANDLE.length, make: 'standing', note: 'Handle peg, 6 x 25 mm, prints standing' },
    { name: 'rod-head', label: 'Head rod', shape: { outer: rect(-3, -3, 3, 3), holes: [] }, count: 1, thickness: BAR, make: 'round-rod', rodLength: by('head').rodLength, note: 'Head rod. The cam end rounds across the rod, the top end along it' },
    { name: 'rod-tail', label: 'Tail rod', shape: { outer: rect(-3, -3, 3, 3), holes: [] }, count: 1, thickness: BAR, make: 'round-rod', rodLength: by('tail').rodLength, note: 'Tail rod, same shape, different length' },
    { name: 'rod-wings', label: 'Wing rod', shape: wingRod(by('wings').rodLength), count: 1, thickness: BAR, make: 'extrude', note: 'Wing rod with the T-cap that lifts both wings' },
    { name: 'body-side-right', label: 'Body side, right', shape: right.shape, blind: right.blind, count: 1, thickness: T, make: 'blind', note: 'Body side for the +x side (right, seen from the crank). Pivot holes face the bed' },
    { name: 'body-side-left', label: 'Body side, left', shape: left.shape, blind: left.blind, count: 1, thickness: T, make: 'blind', note: 'Body side for the other side, mirrored' },
    { name: 'body-spacer', label: 'Body spacer', shape: { outer: rect(0, 0, BODY_SPACER.size, BODY_SPACER.size), holes: [] }, count: 2, thickness: 2 * BODY_IN, make: 'extrude', note: 'Sets the 7.0 mm gap between the body sides' },
    { name: 'head', label: 'Head lever', shape: lever(design, 'head'), count: 1, thickness: T, make: 'extrude', note: 'Head and neck: the nodding lever. The hook hole is the eye' },
    { name: 'tail', label: 'Tail lever', shape: lever(design, 'tail'), count: 1, thickness: T, make: 'extrude', note: 'Tail: the lifting lever' },
    { name: 'wing', label: 'Wing', shape: wing(), count: 2, thickness: WING_T, make: 'extrude', note: 'Wing, 4 mm. Turn one over for the other side' },
    { name: 'wing-knuckle', label: 'Wing knuckle', shape: knuckle(), count: 4, thickness: 4, make: 'extrude', note: 'Glued on top of the wing at its inner edge; holds the pin' },
    { name: 'hinge-bracket', label: 'Hinge bracket', shape: bracket(c), count: 4, thickness: 4, make: 'extrude', note: 'Glued on the body top; the pin turns in it' },
  ];
}

// ---------------------------------------------------------------- meshes

/** On the bed: lowest point at z = 0; x and y start at 0 except for cams, which keep the bore at the origin. */
export const onBed = (mesh: Facet[], keepXY: boolean) => {
  const r = meshReport(mesh);
  return translateMesh(mesh, [keepXY ? 0 : -r.min[0], keepXY ? 0 : -r.min[1], -r.min[2]]);
};
export function partMesh(part: Part): Facet[] {
  switch (part.make) {
    case 'shaft':
      // Lay the shaft on its flat: 2D x → y, 2D y → z, length → x.
      return onBed(permuteAxes(extrude(part.shape, part.thickness), [2, 0, 1]), false);
    case 'round-rod':
      // Lies on one side face: the cam end's rounding is in the bed plane.
      return onBed(permuteAxes(roundEndRod(part.rodLength as number, TIP_R), [2, 0, 1]), false);
    case 'blind':
      return onBed(extrudeBlind(part.shape, part.blind ?? [], BLIND_DEPTH, part.thickness), false);
    default:
      return onBed(extrude(part.shape, part.thickness), part.name.startsWith('cam-'));
  }
}
// ---------------------------------------------------------------- placement

export type P2 = { x: number; y: number };

const rot = (p: P2, c: P2, deg: number): P2 => {
  const t = (deg * Math.PI) / 180;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return { x: c.x + dx * Math.cos(t) - dy * Math.sin(t), y: c.y + dx * Math.sin(t) + dy * Math.cos(t) };
};

/** Cam-frame loop at a shaft angle, as (X, Z) in assembly coordinates. */
export function placeCam(loop: Loop, shaftZ: number, shaftDeg: number): P2[] {
  return loop.map((p) => {
    const q = rot(p, { x: 0, y: 0 }, shaftDeg);
    return { x: -q.x, y: shaftZ + q.y };
  });
}

/** Head or tail lever outline in (y, z) at a shaft angle. */
export function placeLever(loop: Loop, pivot: P2, m: Motion, shaftDeg: number): P2[] {
  const deg = m.side * leverAngle(m, shaftDeg);
  return loop.map((p) => rot(p, pivot, deg));
}

/** A (x, z) loop on the +x wing (wing section or knuckle) at a shaft angle; side −1 mirrors it. */
export function placeWing(loop: Loop, m: Motion, shaftDeg: number, side: 1 | -1): P2[] {
  const deg = leverAngle(m, shaftDeg);
  return loop.map((p) => {
    const q = rot(p, { x: HINGE_X, y: HINGE_Z }, deg);
    return { x: side * q.x, y: q.y };
  });
}

/** Section of the +x wing plate in (x, z) at rest, across its face span. */
export function wingSection(): Loop {
  return rect(WING_INNER_X, HINGE_Z - 3, 58, HINGE_Z - 3 + WING_T);
}

// ---------------------------------------------------------------- paper protractor

/**
 * Paper protractor for lever swing (AUT-FR-033): a disc with a centre hole that fits over
 * a lever pin. Ticks every 5° and numbers every 10° from −40° to +40° either side of the
 * horizontal, where a lever's face lies at rest (0°).
 */
export function leverProtractor(radius = 35): TemplatePart {
  const extras: Mark[] = [];
  for (const sideDeg of [0, 180]) {
    for (let d = -40; d <= 40; d += 5) {
      const t = ((sideDeg + d) * Math.PI) / 180;
      const r0 = d % 10 === 0 ? radius - 6 : radius - 3;
      extras.push({
        kind: 'line',
        points: [
          { x: r0 * Math.cos(t), y: r0 * Math.sin(t) },
          { x: radius * Math.cos(t), y: radius * Math.sin(t) },
        ],
        width: d === 0 ? 0.35 : 0.25, // 0.4 mm is kept for the scale bar alone (m1_check.py finds it by its stroke)
      });
      if (d % 10 === 0) {
        const rt = radius - 11;
        extras.push({ kind: 'text', at: { x: rt * Math.cos(t) - 2.5, y: rt * Math.sin(t) - 1 }, size: 3, text: String(sideDeg ? -d : d) });
      }
    }
  }
  return {
    label: 'Lever protractor (paper)',
    shape: { outer: circle(radius), holes: [circle(1.5).reverse()] },
    extras,
  };
}
