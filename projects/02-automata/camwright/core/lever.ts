// Lever check (AUT-FR-016): a pivoted lever with a flat face, pushed by the round top
// end of a translating follower. A kinematic design aid, not a strength or safety
// analysis (AUT-SR-005). Model: projects/02-automata/docs/specs/p1-dragon.md, Design.
//
// - Pivot P sits a horizontal distance a from the rod axis, on the lever's heavy side.
// - The flat face lies faceOffset (e) below P; the rod's top end is a circle of radius
//   topRadius (r) with centre C. w = C.z − P.z and k = e + r.
// - The lever angle φ solves w·cos φ − a·sin φ = −k, taken as
//   φ = acos(−k / √(a² + w²)) − atan2(a, w), positive when the heavy end rises.
// - The contact angle (between the rod axis and the face normal) equals |φ|.
// - C.z = shaftZ + pitchRadius(θ) + rodLength.

import type { CamProfile } from './profile.ts';

export const DEFAULT_LEVER_CONTACT_LIMIT_DEG = 30;

/** Largest |φ| accepted; beyond it the solution is on the wrong branch or the lever is drawn on the wrong side. */
const MAX_ANGLE_DEG = 60;
const DEG = Math.PI / 180;

export interface Lever {
  /** Horizontal distance from the rod axis to the pivot, in mm; above 0. */
  a: number;
  /** Pivot height, in mm, in the same frame as shaftZ. */
  pivotZ: number;
  /** Distance from the pivot down to the flat face, in mm. */
  faceOffset: number;
  /** Radius of the rod's round top end, in mm. */
  topRadius: number;
  /** From the cam-end tip centre to the top-end centre, in mm. */
  rodLength: number;
  /** Contact-angle limit in degrees. Default 30°. */
  limitDeg?: number;
}

export interface LeverReport {
  /** Lever angle at every profile sample, in degrees. */
  angleDeg: number[];
  minDeg: number;
  maxDeg: number;
  swingDeg: number;
  maxContactDeg: number;
  /** Cam angles (degrees) where the contact angle is above the limit. */
  overLimitDeg: number[];
  /** Distance along the face from the point under the pivot to the contact point, in mm, at every sample. */
  contactMm: number[];
  ok: boolean;
}

/** φ in degrees for one rod-top height, or NaN when the rod end cannot reach the face. */
function angleAt(a: number, w: number, k: number): number {
  const c = -k / Math.hypot(a, w);
  if (!(c >= -1 && c <= 1)) return NaN;
  return (Math.acos(c) - Math.atan2(a, w)) / DEG;
}

function checkGeometry(lever: Omit<Lever, 'rodLength'>): number {
  const { a, faceOffset: e, topRadius: r } = lever;
  if (!(a > 0)) throw new RangeError(`Lever distance a is ${a} mm; it must be above 0 mm.`);
  if (!(e >= 0)) throw new RangeError(`Face offset is ${e} mm; it must be 0 mm or more.`);
  if (!(r >= 0)) throw new RangeError(`Rod top radius is ${r} mm; it must be 0 mm or more.`);
  return e + r;
}

export function leverMotion(profile: CamProfile, shaftZ: number, lever: Lever): LeverReport {
  const k = checkGeometry(lever);
  const { a, pivotZ, rodLength } = lever;
  const limitDeg = lever.limitDeg ?? DEFAULT_LEVER_CONTACT_LIMIT_DEG;
  const angleDeg: number[] = [];
  const contactMm: number[] = [];
  const overLimitDeg: number[] = [];
  let minDeg = Infinity;
  let maxDeg = -Infinity;
  for (const p of profile.samples) {
    const w = shaftZ + p.pitchRadius + rodLength - pivotZ;
    if (Math.hypot(a, w) < k) {
      throw new RangeError(
        `At ${p.thetaDeg}° the rod end is ${Math.hypot(a, w).toFixed(3)} mm from the pivot, ` +
          `less than face offset plus top radius (${k} mm); it cannot touch the face.`,
      );
    }
    const phi = angleAt(a, w, k);
    if (Math.abs(phi) > MAX_ANGLE_DEG) {
      throw new RangeError(
        `At ${p.thetaDeg}° the lever angle is ${phi.toFixed(2)}°, beyond ±${MAX_ANGLE_DEG}°: ` +
          'check the rod length and that the lever is drawn on the rod side of the pivot.',
      );
    }
    angleDeg.push(phi);
    // Contact point = C + r·n; its distance along the face direction (cos φ, sin φ) from
    // the foot of the pivot (−e·n) is C·t, since n ⟂ t.
    contactMm.push(a * Math.cos(phi * DEG) + w * Math.sin(phi * DEG));
    if (phi < minDeg) minDeg = phi;
    if (phi > maxDeg) maxDeg = phi;
    if (Math.abs(phi) > limitDeg) overLimitDeg.push(p.thetaDeg);
  }
  const maxContactDeg = Math.max(Math.abs(minDeg), Math.abs(maxDeg));
  return {
    angleDeg,
    minDeg,
    maxDeg,
    swingDeg: maxDeg - minDeg,
    maxContactDeg,
    overLimitDeg,
    contactMm,
    ok: overLimitDeg.length === 0,
  };
}

/** Rod length (bisection to 0.001 mm) that makes the largest and smallest lever angles equal and opposite. */
export function centredRodLength(profile: CamProfile, shaftZ: number, lever: Omit<Lever, 'rodLength'>): number {
  const k = checkGeometry(lever);
  const { a, pivotZ } = lever;
  const radii = profile.samples.map((p) => p.pitchRadius);
  const rMin = Math.min(...radii);
  const rMax = Math.max(...radii);
  // φ rises with w, so the extremes come from the smallest and largest pitch radius.
  const balance = (L: number) => {
    const lo = angleAt(a, shaftZ + rMin + L - pivotZ, k);
    const hi = angleAt(a, shaftZ + rMax + L - pivotZ, k);
    return lo + hi;
  };
  // φ = 0 at w = −k, so centre the lift on w = −k to start.
  const guess = pivotZ - k - shaftZ - (rMin + rMax) / 2;
  const step = rMax - rMin + a + k + 1;
  let lo = guess - step;
  let hi = guess + step;
  for (let i = 0; i < 60 && !(balance(lo) < 0); i++) lo -= step;
  for (let i = 0; i < 60 && !(balance(hi) > 0); i++) hi += step;
  if (!(balance(lo) < 0) || !(balance(hi) > 0)) {
    throw new RangeError('No rod length centres this lever: the rod end cannot reach the face over the lift.');
  }
  while (hi - lo > 0.001) {
    const mid = (lo + hi) / 2;
    const b = balance(mid);
    if (Number.isNaN(b)) throw new RangeError(`At rod length ${mid.toFixed(3)} mm the rod end cannot reach the face.`);
    if (b < 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
