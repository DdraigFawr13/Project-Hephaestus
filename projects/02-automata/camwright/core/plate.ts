// A cam as a flat plate: the cam outline with a shaft bore, a keying feature and
// marks (AUT-FR-021, AUT-FR-026, AUT-FR-027). Plain 2D; stl.ts extrudes it and
// template.ts draws it on paper.

import type { CamProfile } from './profile.ts';
import { circle, type DBore, dShape, type Loop, type Shape } from './shape.ts';

export const DEFAULT_FIT_CLEARANCE_MM = 0.2;

export type Keying =
  | ({ kind: 'd-flat' } & DBore)
  /** Round bore plus two pin holes on a pitch circle, either side of the bore on the x axis. */
  | { kind: 'two-pin'; diameter: number; pinDiameter: number; pinPitchRadius: number };

export interface PlateOptions {
  keying: Keying;
  /**
   * Added to every fitted feature, per side: the bore and keying feature (AUT-FR-027). A
   * 0.2 mm clearance makes a 6 mm bore 6.4 mm across. Default 0.2 mm; use 0 for paper
   * templates, where the cut line is drawn at nominal size.
   */
  clearance?: number;
  /**
   * Through-hole marks at cam angles, so the plate shows its zero angle (AUT-FR-021).
   * Each sits on radius `radius` under the follower at that angle.
   */
  marks?: { angleDeg: number; radius: number; diameter: number }[];
  /**
   * Cam phase on a shared shaft, degrees. The outline and marks are turned by −phase about
   * the bore centre; the keying holes stay put. At shaft angle = phase the follower sits on
   * the cam's θ = 0 point, so the cam angle is (shaft angle − phase). Default 0°.
   */
  phaseDeg?: number;
}

/** Turns a loop about the origin by angleDeg (counter-clockwise when positive). */
function turn(loop: Loop, angleDeg: number): Loop {
  if (angleDeg === 0) return loop;
  const t = (angleDeg * Math.PI) / 180;
  const c = Math.cos(t);
  const s = Math.sin(t);
  return loop.map((p) => ({ x: p.x * c - p.y * s, y: p.x * s + p.y * c }));
}

/** The cam surface as a loop, taken from the synthesised profile samples. */
export function camOutline(profile: CamProfile): Loop {
  return profile.samples.map((s) => ({ x: s.profile.x, y: s.profile.y }));
}

/**
 * Where a point at cam angle θ and radius r sits in the cam's own frame: the follower is
 * on +y, so angle θ is at polar angle 90° − θ (see profile.ts).
 */
export function camFramePoint(angleDeg: number, radius: number): { x: number; y: number } {
  const psi = ((90 - angleDeg) * Math.PI) / 180;
  return { x: radius * Math.cos(psi), y: radius * Math.sin(psi) };
}

export function keyingHoles(keying: Keying, clearance: number): Loop[] {
  if (keying.kind === 'd-flat') return [dShape(keying, clearance)];
  const r = keying.diameter / 2 + clearance;
  const pr = keying.pinDiameter / 2 + clearance;
  if (keying.pinPitchRadius - pr <= r) throw new RangeError('The key pins overlap the bore.');
  return [circle(r), circle(pr, keying.pinPitchRadius, 0), circle(pr, -keying.pinPitchRadius, 0)];
}

export function camPlate(profile: CamProfile, options: PlateOptions): Shape {
  const clearance = options.clearance ?? DEFAULT_FIT_CLEARANCE_MM;
  if (!(clearance >= 0)) throw new RangeError(`Fit clearance is ${clearance} mm; it must be 0 mm or more.`);
  const phase = options.phaseDeg ?? 0;
  if (!Number.isFinite(phase)) throw new RangeError(`Phase is ${phase}°; it must be a finite number.`);
  const holes = keyingHoles(options.keying, clearance);
  for (const m of options.marks ?? []) {
    const c = camFramePoint(m.angleDeg, m.radius);
    holes.push(turn(circle(m.diameter / 2, c.x, c.y), -phase));
  }
  // Every hole must stay inside the base circle with at least 2 mm of material.
  const limit = profile.params.baseRadius - 2;
  for (const h of holes) {
    const far = Math.max(...h.map((p) => Math.hypot(p.x, p.y)));
    if (far > limit) throw new RangeError(`A hole reaches ${far.toFixed(2)} mm from the centre; keep it inside ${limit} mm.`);
  }
  return { outer: turn(camOutline(profile), -phase), holes };
}
