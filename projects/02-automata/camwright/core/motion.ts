// Motion laws and displacement diagrams (AUT-FR-001, AUT-FR-002, AUT-FR-003).
// Angles in the public API are degrees. Derivatives are with respect to cam
// angle in radians: v = ds/dθ (mm/rad), a = d²s/dθ² (mm/rad²).

export type MotionLaw = 'simple-harmonic' | 'cycloidal' | 'polynomial-345';

export const MOTION_LAWS: readonly MotionLaw[] = ['simple-harmonic', 'cycloidal', 'polynomial-345'];

export type Segment =
  | { type: 'rise'; law: MotionLaw; spanDeg: number; lift: number }
  | { type: 'return'; law: MotionLaw; spanDeg: number; lift: number }
  | { type: 'dwell'; spanDeg: number };

export interface Diagram {
  segments: Segment[];
}

/** Follower state at one cam angle: displacement and its first two derivatives. */
export interface Kinematics {
  s: number;
  v: number;
  a: number;
}

const DEG = Math.PI / 180;
const SPAN_TOLERANCE_DEG = 1e-9;
const LIFT_TOLERANCE_MM = 1e-9;

/**
 * Normalised law over u = θ/β in [0, 1] for a rise of lift h over span β (rad).
 * Formulas: Norton, "Cam Design and Manufacturing Handbook", ch. 3.
 */
export function lawKinematics(law: MotionLaw, u: number, h: number, beta: number): Kinematics {
  switch (law) {
    case 'simple-harmonic': {
      const k = Math.PI * u;
      return {
        s: (h / 2) * (1 - Math.cos(k)),
        v: ((Math.PI * h) / (2 * beta)) * Math.sin(k),
        a: ((Math.PI * Math.PI * h) / (2 * beta * beta)) * Math.cos(k),
      };
    }
    case 'cycloidal': {
      const k = 2 * Math.PI * u;
      return {
        s: h * (u - Math.sin(k) / (2 * Math.PI)),
        v: (h / beta) * (1 - Math.cos(k)),
        a: ((2 * Math.PI * h) / (beta * beta)) * Math.sin(k),
      };
    }
    case 'polynomial-345': {
      const u2 = u * u;
      const u3 = u2 * u;
      return {
        s: h * (10 * u3 - 15 * u2 * u2 + 6 * u3 * u2),
        v: (h / beta) * (30 * u2 - 60 * u3 + 30 * u2 * u2),
        a: (h / (beta * beta)) * (60 * u - 180 * u2 + 120 * u3),
      };
    }
  }
}

export class DiagramError extends Error {}

/** Throws DiagramError unless spans sum to 360° and net lift is 0 mm (AUT-FR-002). */
export function validateDiagram(diagram: Diagram): void {
  const { segments } = diagram;
  if (!Array.isArray(segments) || segments.length === 0) {
    throw new DiagramError('The diagram has no segments.');
  }
  let span = 0;
  let net = 0;
  segments.forEach((seg, i) => {
    if (!(seg.spanDeg > 0) || !Number.isFinite(seg.spanDeg)) {
      throw new DiagramError(`Segment ${i + 1} has a span of ${seg.spanDeg}°; it must be above 0°.`);
    }
    if (seg.type !== 'dwell') {
      if (!(seg.lift > 0) || !Number.isFinite(seg.lift)) {
        throw new DiagramError(`Segment ${i + 1} has a lift of ${seg.lift} mm; it must be above 0 mm.`);
      }
      if (!MOTION_LAWS.includes(seg.law)) {
        throw new DiagramError(`Segment ${i + 1} has an unknown motion law "${String(seg.law)}".`);
      }
      net += seg.type === 'rise' ? seg.lift : -seg.lift;
    }
    span += seg.spanDeg;
  });
  if (Math.abs(span - 360) > SPAN_TOLERANCE_DEG) {
    throw new DiagramError(`Segment spans sum to ${span}°; they must sum to 360°.`);
  }
  if (Math.abs(net) > LIFT_TOLERANCE_MM) {
    throw new DiagramError(`Net lift over one revolution is ${net} mm; it must be 0 mm.`);
  }
}

/** One segment placed on the revolution: start angle and the level the follower starts from. */
export interface PlacedSegment {
  index: number;
  segment: Segment;
  startDeg: number;
  endDeg: number;
  startLevel: number;
}

export function placeSegments(diagram: Diagram): PlacedSegment[] {
  let start = 0;
  let level = 0;
  return diagram.segments.map((segment, index) => {
    const placed = { index, segment, startDeg: start, endDeg: start + segment.spanDeg, startLevel: level };
    start += segment.spanDeg;
    if (segment.type === 'rise') level += segment.lift;
    if (segment.type === 'return') level -= segment.lift;
    return placed;
  });
}

/** Kinematics inside one placed segment at local angle (degrees from its start). */
export function segmentKinematics(placed: PlacedSegment, localDeg: number): Kinematics {
  const seg = placed.segment;
  if (seg.type === 'dwell') return { s: placed.startLevel, v: 0, a: 0 };
  const beta = seg.spanDeg * DEG;
  const u = Math.min(Math.max(localDeg / seg.spanDeg, 0), 1);
  const k = lawKinematics(seg.law, u, seg.lift, beta);
  if (seg.type === 'rise') return { s: placed.startLevel + k.s, v: k.v, a: k.a };
  return { s: placed.startLevel - k.s, v: -k.v, a: -k.a };
}

/**
 * Follower kinematics at cam angle thetaDeg (any real value, wrapped to [0, 360)).
 * The diagram is validated first. Displacement is measured from the lowest level, so
 * diagrams that start mid-lift still have s >= 0.
 */
export function evaluate(diagram: Diagram, thetaDeg: number): Kinematics {
  return evaluator(diagram)(thetaDeg);
}

/** Validates once and returns a fast evaluator for repeated sampling. */
export function evaluator(diagram: Diagram): (thetaDeg: number) => Kinematics {
  validateDiagram(diagram);
  const placed = placeSegments(diagram);
  const minLevel = Math.min(...placed.map((p) => p.startLevel));
  return (thetaDeg: number) => {
    const t = ((thetaDeg % 360) + 360) % 360;
    const p = placed.find((q) => t < q.endDeg) ?? placed[placed.length - 1];
    const k = segmentKinematics(p, t - p.startDeg);
    return { s: k.s - minLevel, v: k.v, a: k.a };
  };
}
