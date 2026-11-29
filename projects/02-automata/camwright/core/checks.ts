// Design checks (AUT-FR-011, AUT-FR-012, AUT-FR-013). These are kinematic design
// aids, not a strength or safety analysis (AUT-SR-005).

import { type Diagram, type MotionLaw, placeSegments, segmentKinematics, validateDiagram } from './motion.ts';
import type { CamProfile } from './profile.ts';

export const DEFAULT_PRESSURE_ANGLE_LIMIT_DEG = 30;

export const CHECK_NOTICE =
  'These checks are kinematic design aids. They are not a strength or safety analysis.';

export interface PressureAngleReport {
  limitDeg: number;
  maxAbsDeg: number;
  atDeg: number;
  /** Cam angles (degrees) where |pressure angle| is above the limit. */
  overLimitDeg: number[];
  ok: boolean;
}

export function checkPressureAngle(
  profile: CamProfile,
  limitDeg: number = DEFAULT_PRESSURE_ANGLE_LIMIT_DEG,
): PressureAngleReport {
  let maxAbsDeg = 0;
  let atDeg = 0;
  const overLimitDeg: number[] = [];
  for (const p of profile.samples) {
    const abs = Math.abs(p.pressureAngleDeg);
    if (abs > maxAbsDeg) {
      maxAbsDeg = abs;
      atDeg = p.thetaDeg;
    }
    if (abs > limitDeg) overLimitDeg.push(p.thetaDeg);
  }
  return { limitDeg, maxAbsDeg, atDeg, overLimitDeg, ok: overLimitDeg.length === 0 };
}

export interface UndercutReport {
  tipRadius: number;
  /** Smallest positive (convex) pitch-curve radius of curvature, in mm. */
  minConvexRadius: number;
  atDeg: number;
  /** Cam angles where the convex radius is not greater than the tip radius. */
  undercutDeg: number[];
  ok: boolean;
}

export function checkUndercut(profile: CamProfile): UndercutReport {
  const rf = profile.params.tipRadius;
  let minConvexRadius = Infinity;
  let atDeg = 0;
  const undercutDeg: number[] = [];
  for (const p of profile.samples) {
    const rho = p.pitchCurvature;
    if (rho > 0 && rho < minConvexRadius) {
      minConvexRadius = rho;
      atDeg = p.thetaDeg;
    }
    // A negative denominator gives ρ < 0 (concave); a near-zero one is a cusp.
    if (rho > 0 && rho <= rf) undercutDeg.push(p.thetaDeg);
  }
  return { tipRadius: rf, minConvexRadius, atDeg, undercutDeg, ok: undercutDeg.length === 0 };
}

export interface Discontinuity {
  /** Cam angle of the boundary, in degrees. */
  atDeg: number;
  /** 1-based segment numbers on each side of the boundary. */
  between: [number, number];
  quantity: 'velocity' | 'acceleration';
  /** Jump (after minus before), in mm/rad or mm/rad². */
  jump: number;
  /** Motion laws whose end value at this boundary is not zero. */
  causedBy: MotionLaw[];
  message: string;
}

const JUMP_TOLERANCE = 1e-9;

/** Flags every segment boundary where velocity or acceleration jumps (AUT-FR-013). */
export function checkContinuity(diagram: Diagram): Discontinuity[] {
  validateDiagram(diagram);
  const placed = placeSegments(diagram);
  const out: Discontinuity[] = [];
  for (let i = 0; i < placed.length; i++) {
    const before = placed[i];
    const after = placed[(i + 1) % placed.length];
    const end = segmentKinematics(before, before.segment.spanDeg);
    const start = segmentKinematics(after, 0);
    for (const quantity of ['velocity', 'acceleration'] as const) {
      const key = quantity === 'velocity' ? 'v' : 'a';
      const jump = start[key] - end[key];
      const scale = Math.max(1, Math.abs(start[key]), Math.abs(end[key]));
      if (Math.abs(jump) <= JUMP_TOLERANCE * scale) continue;
      const causedBy: MotionLaw[] = [];
      for (const [seg, k] of [
        [before.segment, end],
        [after.segment, start],
      ] as const) {
        if (seg.type !== 'dwell' && Math.abs(k[key]) > JUMP_TOLERANCE * scale && !causedBy.includes(seg.law)) {
          causedBy.push(seg.law);
        }
      }
      const atDeg = before.endDeg % 360;
      const pair: [number, number] = [before.index + 1, after.index + 1];
      out.push({
        atDeg,
        between: pair,
        quantity,
        jump,
        causedBy,
        message:
          `${quantity[0].toUpperCase()}${quantity.slice(1)} jumps at ${atDeg}° between segments ` +
          `${pair[0]} and ${pair[1]}` +
          (causedBy.length ? `, caused by the ${causedBy.join(' and ')} law.` : '.'),
      });
    }
  }
  return out;
}
