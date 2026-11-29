// Pitch curve and cam profile for a disc cam with an in-line translating follower
// with a round tip: roller or pin, or a knife edge when tipRadius is 0 (AUT-FR-010).
//
// Geometry and conventions:
// - Base circle radius Rb is the smallest radius of the cam surface. The prime circle
//   is Rp = Rb + rf, where rf is the tip radius. Pitch radius R(θ) = Rp + s(θ).
// - The cam turns counter-clockwise by θ; the follower sits on the +y axis. In the cam
//   frame the follower tip centre is at polar angle 90° − θ, so θ = 0 (the zero mark)
//   is on +y and the profile runs clockwise as θ grows.
// - Pressure angle φ = atan(v / R) (Norton eq. 8.1 with zero offset).
// - Pitch-curve radius of curvature ρ = (R² + v²)^1.5 / (R² + 2v² − R·a). Positive means
//   convex. The cam surface is the pitch curve offset inward by rf, so its radius is
//   ρ − rf on convex parts; undercut happens where ρ ≤ rf (AUT-FR-012).

import { type Diagram, evaluator } from './motion.ts';

export type FollowerTip = 'roller' | 'pin' | 'knife';

export interface CamParameters {
  baseRadius: number;
  tipRadius: number;
  /** Angular step in degrees; must divide 360 and be 0.5° or finer. Default 0.5°. */
  stepDeg?: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface ProfileSample {
  thetaDeg: number;
  s: number;
  v: number;
  a: number;
  pitchRadius: number;
  pitch: Point;
  profile: Point;
  pressureAngleDeg: number;
  /** Pitch-curve radius of curvature in mm; positive is convex, negative concave. */
  pitchCurvature: number;
}

export interface CamProfile {
  params: Required<CamParameters>;
  samples: ProfileSample[];
}

export const MAX_STEP_DEG = 0.5;
const DEG = Math.PI / 180;

export function synthesize(diagram: Diagram, params: CamParameters): CamProfile {
  const stepDeg = params.stepDeg ?? MAX_STEP_DEG;
  const { baseRadius: rb, tipRadius: rf } = params;
  if (!(rb > 0)) throw new RangeError(`Base circle radius is ${rb} mm; it must be above 0 mm.`);
  if (!(rf >= 0)) throw new RangeError(`Tip radius is ${rf} mm; it must be 0 mm or more.`);
  if (!(stepDeg > 0) || stepDeg > MAX_STEP_DEG) {
    throw new RangeError(`Angular step is ${stepDeg}°; it must be above 0° and at most ${MAX_STEP_DEG}°.`);
  }
  const count = Math.round(360 / stepDeg);
  if (Math.abs(count * stepDeg - 360) > 1e-9) {
    throw new RangeError(`Angular step ${stepDeg}° does not divide 360°.`);
  }
  const at = evaluator(diagram);
  const rp = rb + rf;
  const samples: ProfileSample[] = [];
  for (let i = 0; i < count; i++) {
    const thetaDeg = i * stepDeg;
    const { s, v, a } = at(thetaDeg);
    const R = rp + s;
    const psi = Math.PI / 2 - thetaDeg * DEG;
    const er = { x: Math.cos(psi), y: Math.sin(psi) };
    const ePsi = { x: -Math.sin(psi), y: Math.cos(psi) };
    // dP/dθ = v·er − R·eψ (ψ falls as θ grows).
    const t = { x: v * er.x - R * ePsi.x, y: v * er.y - R * ePsi.y };
    const tl = Math.hypot(t.x, t.y);
    // Outward normal: the tangent turned so that it points away from the centre.
    let n = { x: t.y / tl, y: -t.x / tl };
    if (n.x * er.x + n.y * er.y < 0) n = { x: -n.x, y: -n.y };
    const pitch = { x: R * er.x, y: R * er.y };
    samples.push({
      thetaDeg,
      s,
      v,
      a,
      pitchRadius: R,
      pitch,
      profile: { x: pitch.x - rf * n.x, y: pitch.y - rf * n.y },
      pressureAngleDeg: Math.atan2(v, R) / DEG,
      pitchCurvature: (R * R + v * v) ** 1.5 / (R * R + 2 * v * v - R * a),
    });
  }
  return { params: { baseRadius: rb, tipRadius: rf, stepDeg }, samples };
}
