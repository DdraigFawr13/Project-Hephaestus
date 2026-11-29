// P1 (AUT-FR-030): every part of the single-cam piece as a flat shape, for the
// printed prototype (STL, AUT-FR-026) and the wooden build (template, AUT-FR-023).
// All parts are 6 mm plates except the handle peg and the shaft.
//
// Frame, in assembly coordinates (mm): base top at z = 0, shaft along y at height
// SHAFT_Z, cam and follower in the plane y = 0 between two uprights.
//   Uprights: plates in the x-z plane, inner faces at y = ±SPAN/2, tabs into the base.
//   Guides:   two plates in the x-y plane with a square hole the follower slides in,
//             tabbed through slots in the uprights at LOWER_GUIDE_Z and UPPER_GUIDE_Z.
//   Follower: a 6 x 6 mm bar with a rounded bottom end (radius TIP_R, the pin tip of D-03)
//             and a disc on top, carrying the figure.
//   Shaft:    printed D-shaft; cam, crank and collar have D-bores; uprights have running holes.

import { type CamProfile, camPlate, type Keying } from '../core/index.ts';
import { arc, circle, dShape, type Loop, rect, type Shape } from '../core/shape.ts';

export const T = 6; // plate thickness
export const SPAN = 8; // gap between the uprights' inner faces
export const SHAFT_Z = 66;
export const TIP_R = 3;
export const BAR = 6; // follower bar width
export const LOWER_GUIDE_Z = SHAFT_Z + 66; // bottom face of the lower guide
export const UPPER_GUIDE_Z = SHAFT_Z + 92;
export const UPRIGHT_TOP = SHAFT_Z + 104;
export const UPRIGHT_HALF_W = 20;
export const GUIDE_TAB_HALF_W = 8;
export const FOLLOWER_BAR_LENGTH = 70; // tip centre to where the disc starts
// The figure is a sun (Morgan, 2026-11-29: "simple but not just a plain disc"): it rises
// and sets once per crank turn. Rays alternate between SUN_R and SUN_INNER_R.
export const SUN_R = 18;
export const SUN_INNER_R = 13;
export const SUN_RAYS = 10;
export const SUN_CENTRE = FOLLOWER_BAR_LENGTH + 12; // above the tip centre
export const SHAFT_LENGTH = 36;
export const CRANK_THROW = 35;
export const HANDLE = { diameter: 6, length: 25 };
export const RUNNING_HOLE = 6.5; // charter section 5: 6 mm shafts in 6.5 mm clearance holes

export interface P1Options {
  profile: CamProfile;
  keying: Extract<Keying, { kind: 'd-flat' }>;
  /** Fit clearance per side (AUT-FR-027): 0.2 mm for prints, 0 for the paper template. */
  clearance: number;
  marks: { angleDeg: number; radius: number; diameter: number }[];
}

export interface Part {
  name: string;
  label: string;
  shape: Shape;
  count: number;
  /** Extrusion length in mm (plate thickness, peg or shaft length). */
  thickness: number;
}

const square = (half: number, cx = 0, cy = 0): Loop => rect(cx - half, cy - half, cx + half, cy + half);

export function upright(c: number): Shape {
  const w = UPRIGHT_HALF_W;
  // Outline counter-clockwise, with two tabs below z = 0 that drop into the base.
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
    { x: -w, y: UPRIGHT_TOP },
  ];
  const slot = (z: number) => rect(-GUIDE_TAB_HALF_W - c, z - c, GUIDE_TAB_HALF_W + c, z + T + c);
  return {
    outer,
    holes: [circle(RUNNING_HOLE / 2 + c, 0, SHAFT_Z), slot(LOWER_GUIDE_Z), slot(UPPER_GUIDE_Z)],
  };
}

export function guide(c: number): Shape {
  const h = SPAN / 2;
  const outer: Loop = [
    { x: -15, y: -h },
    { x: -GUIDE_TAB_HALF_W, y: -h },
    { x: -GUIDE_TAB_HALF_W, y: -h - T },
    { x: GUIDE_TAB_HALF_W, y: -h - T },
    { x: GUIDE_TAB_HALF_W, y: -h },
    { x: 15, y: -h },
    { x: 15, y: h },
    { x: GUIDE_TAB_HALF_W, y: h },
    { x: GUIDE_TAB_HALF_W, y: h + T },
    { x: -GUIDE_TAB_HALF_W, y: h + T },
    { x: -GUIDE_TAB_HALF_W, y: h },
    { x: -15, y: h },
  ];
  return { outer, holes: [square(BAR / 2 + c)] };
}

/** Sun outline, counter-clockwise, with a valley (not a ray) pointing straight down. */
function sunOutline(): Loop {
  const pts: Loop = [];
  for (let i = 0; i < 2 * SUN_RAYS; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / SUN_RAYS;
    const r = i % 2 === 0 ? SUN_INNER_R : SUN_R;
    pts.push({ x: r * Math.cos(a), y: SUN_CENTRE + r * Math.sin(a) });
  }
  return pts;
}

/** Where the outline first crosses the vertical line x = xLine below the sun's centre. */
function crossing(loop: Loop, xLine: number): { index: number; at: { x: number; y: number } } {
  for (let i = 0; i < loop.length; i++) {
    const p = loop[i];
    const q = loop[(i + 1) % loop.length];
    if ((p.x - xLine) * (q.x - xLine) <= 0 && p.x !== q.x && Math.min(p.y, q.y) < SUN_CENTRE) {
      const t = (xLine - p.x) / (q.x - p.x);
      return { index: i, at: { x: xLine, y: p.y + t * (q.y - p.y) } };
    }
  }
  throw new Error(`The sun outline never crosses x = ${xLine}.`);
}

/** Height above the tip centre where the bar meets the sun: the figure's lowest edge outside the bar. */
export function figureBottom(): number {
  const sun = sunOutline();
  return Math.min(crossing(sun, BAR / 2).at.y, crossing(sun, -BAR / 2).at.y);
}

export function follower(): Shape {
  const r = BAR / 2;
  const sun = sunOutline();
  const right = crossing(sun, r);
  const left = crossing(sun, -r);
  // Rounded tip (centre at the origin), up the bar's right side, round the sun to the left side.
  const outer: Loop = [...arc(0, 0, TIP_R, Math.PI, 2 * Math.PI), right.at];
  for (let i = right.index + 1; ; i = (i + 1) % sun.length) {
    outer.push(sun[i % sun.length]);
    if (i % sun.length === left.index) break;
  }
  outer.push(left.at);
  // Face: two eyes and a smile, all through-holes.
  const smile: Loop = [...arc(0, SUN_CENTRE, 8, (200 * Math.PI) / 180, (340 * Math.PI) / 180), ...arc(0, SUN_CENTRE, 6, (340 * Math.PI) / 180, (200 * Math.PI) / 180)];
  return { outer, holes: [circle(1.8, -4.5, SUN_CENTRE + 3), circle(1.8, 4.5, SUN_CENTRE + 3), smile] };
}

export function base(c: number): Shape {
  const h = SPAN / 2;
  const slots: Loop[] = [];
  for (const sy of [1, -1]) {
    for (const [x0, x1] of [
      [-15, -5],
      [5, 15],
    ]) {
      const y0 = sy > 0 ? h : -h - T;
      slots.push(rect(x0 - c, y0 - c, x1 + c, y0 + T + c));
    }
  }
  return { outer: rect(-50, -40, 50, 40), holes: slots };
}

export function crank(keying: P1Options['keying'], c: number): Shape {
  const r = 7;
  const outer: Loop = [...arc(0, 0, r, Math.PI, 2 * Math.PI), ...arc(0, CRANK_THROW, r, 0, Math.PI)];
  return { outer, holes: [dShape(keying, c), circle(HANDLE.diameter / 2 + c, 0, CRANK_THROW)] };
}

export function collar(keying: P1Options['keying'], c: number): Shape {
  return { outer: circle(8), holes: [dShape(keying, c)] };
}

export function p1Parts(o: P1Options): Part[] {
  const c = o.clearance;
  return [
    { name: 'cam', label: 'Cam', shape: camPlate(o.profile, { keying: o.keying, clearance: c, marks: o.marks }), count: 1, thickness: T },
    { name: 'upright', label: 'Upright', shape: upright(c), count: 2, thickness: T },
    { name: 'guide', label: 'Follower guide', shape: guide(c), count: 2, thickness: T },
    { name: 'follower', label: 'Follower', shape: follower(), count: 1, thickness: T },
    { name: 'base', label: 'Base', shape: base(c), count: 1, thickness: T },
    { name: 'crank', label: 'Crank', shape: crank(o.keying, c), count: 1, thickness: T },
    { name: 'collar', label: 'Collar', shape: collar(o.keying, c), count: 1, thickness: T },
    { name: 'handle', label: 'Handle peg', shape: { outer: circle(HANDLE.diameter / 2), holes: [] }, count: 1, thickness: HANDLE.length },
    { name: 'shaft', label: 'D-shaft', shape: { outer: dShape(o.keying, 0), holes: [] }, count: 1, thickness: SHAFT_LENGTH },
  ];
}

/**
 * Fit test coupon (charter risk "printed parts shrink or fit tightly"): four D-bores and
 * four square follower holes at clearances 0.1 to 0.4 mm, marked by 1 to 4 dots, plus a
 * short D-shaft peg to try in them.
 */
export const COUPON_CLEARANCES = [0.1, 0.2, 0.3, 0.4];

export function coupon(keying: P1Options['keying']): Shape {
  const holes: Loop[] = [];
  COUPON_CLEARANCES.forEach((c, i) => {
    const x = -27 + 18 * i;
    holes.push(dShape(keying, c, x, 4));
    holes.push(square(BAR / 2 + c, x, -9));
    for (let k = 0; k <= i; k++) holes.push(circle(0.8, x - 4.5 + 3 * k, 14));
  });
  return { outer: rect(-37, -16, 37, 18), holes };
}

/**
 * Assembly drawing (SVG, mm): front views at two cam angles and a side view, for the
 * build notes and to check clearances by eye. Not a manufacturing file.
 */
export function assemblySvg(o: P1Options, anglesDeg: number[]): string {
  const parts = p1Parts(o);
  const cam = parts[0].shape;
  const fol = follower();
  const up = upright(0);
  const viewW = 130;
  const top = 240;
  const bottomZ = -10;
  const views = anglesDeg.length + 1;
  const W = viewW * views;
  const H = top - bottomZ + 14;
  const out: string[] = [];
  const path = (pts: { x: number; y: number }[], ox: number, style: string) =>
    `<path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${(ox + p.x).toFixed(2)} ${(top - p.y).toFixed(2)}`).join(' ')} Z" ${style}/>`;
  const box = (x0: number, z0: number, x1: number, z1: number, ox: number, style: string) =>
    path(rect(x0, z0, x1, z1), ox, style);
  const thin = 'fill="none" stroke="#777" stroke-width="0.4"';
  const solid = (fill: string) => `fill="${fill}" fill-opacity="0.85" stroke="#222" stroke-width="0.5"`;
  const label = (x: number, text: string) =>
    `<text x="${x}" y="${H - 3}" font-family="Helvetica, Arial, sans-serif" font-size="6" text-anchor="middle">${text}</text>`;
  anglesDeg.forEach((deg, i) => {
    const ox = viewW * i + viewW / 2;
    out.push(path(up.outer, ox, thin));
    for (const h of up.holes) out.push(path(h, ox, thin));
    out.push(box(-50, -T, 50, 0, ox, solid('#c9b48a')));
    // Cam turned anticlockwise by deg about the shaft.
    const t = (deg * Math.PI) / 180;
    const rot = (l: Loop) =>
      l.map((p) => ({ x: p.x * Math.cos(t) - p.y * Math.sin(t), y: SHAFT_Z + p.x * Math.sin(t) + p.y * Math.cos(t) }));
    out.push(path(rot(cam.outer), ox, solid('#e8a33d')));
    for (const h of cam.holes) out.push(path(rot(h), ox, 'fill="#fff" stroke="#222" stroke-width="0.4"'));
    const sample = o.profile.samples[Math.round(deg / o.profile.params.stepDeg) % o.profile.samples.length];
    const tipZ = SHAFT_Z + sample.pitchRadius;
    out.push(path(fol.outer.map((p) => ({ x: p.x, y: p.y + tipZ })), ox, solid('#5b8bd9')));
    for (const z of [LOWER_GUIDE_Z, UPPER_GUIDE_Z]) {
      out.push(box(-15, z, -BAR / 2, z + T, ox, solid('#9fbf8f')));
      out.push(box(BAR / 2, z, 15, z + T, ox, solid('#9fbf8f')));
    }
    out.push(label(ox, `Front, crank at ${deg}°, lift ${sample.s.toFixed(1)} mm`));
  });
  // Side view: y across, z up. Crank at the front (+y), collar at the back.
  const ox = viewW * anglesDeg.length + viewW / 2;
  const h = SPAN / 2;
  out.push(box(-40, -T, 40, 0, ox, solid('#c9b48a')));
  for (const s of [1, -1]) {
    out.push(box(s > 0 ? h : -h - T, -T, s > 0 ? h + T : -h, UPRIGHT_TOP, ox, solid('#d8c9a8')));
  }
  const shaftY0 = -h - 2 * T - 1;
  out.push(box(shaftY0, SHAFT_Z - 3, shaftY0 + SHAFT_LENGTH, SHAFT_Z + 3, ox, solid('#888')));
  out.push(box(-h - 2 * T - 0.5, SHAFT_Z - 8, -h - T - 0.5, SHAFT_Z + 8, ox, solid('#e8a33d')));
  out.push(box(h + T + 0.5, SHAFT_Z - 7, h + 2 * T + 0.5, SHAFT_Z + 7 + CRANK_THROW, ox, solid('#e8a33d')));
  out.push(box(h + 2 * T + 0.5, SHAFT_Z + CRANK_THROW - 3, h + 2 * T + 0.5 + HANDLE.length - T, SHAFT_Z + CRANK_THROW + 3, ox, solid('#888')));
  const camYs = cam.outer.map((p) => p.y); // cam at 0°: its own frame
  out.push(box(-T / 2, SHAFT_Z + Math.min(...camYs), T / 2, SHAFT_Z + Math.max(...camYs), ox, solid('#e8a33d')));
  const lowTip = SHAFT_Z + o.profile.samples[0].pitchRadius;
  out.push(box(-T / 2, lowTip - TIP_R, T / 2, lowTip + SUN_CENTRE + SUN_R, ox, solid('#5b8bd9')));
  for (const z of [LOWER_GUIDE_Z, UPPER_GUIDE_Z]) out.push(box(-h - T, z, h + T, z + T, ox, solid('#9fbf8f')));
  out.push(label(ox, 'Side, crank at the front'));
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">`,
    `<rect width="${W}" height="${H}" fill="#fff"/>`,
    ...out,
    '</svg>',
    '',
  ].join('\n');
}
