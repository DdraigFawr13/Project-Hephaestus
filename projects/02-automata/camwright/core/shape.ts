// Flat 2D shapes in millimetres: an outer loop with holes. Used for cam plates
// (AUT-FR-021, AUT-FR-026), the paper template (AUT-FR-023) and piece parts.
// Outer loops run counter-clockwise and holes clockwise once normalised.

import type { Point } from './profile.ts';

export type Loop = Point[];

export interface Shape {
  outer: Loop;
  holes: Loop[];
}

/** Twice the signed area of a loop: positive when counter-clockwise. */
export function signedArea2(loop: Loop): number {
  let a = 0;
  for (let i = 0; i < loop.length; i++) {
    const p = loop[i];
    const q = loop[(i + 1) % loop.length];
    a += p.x * q.y - q.x * p.y;
  }
  return a;
}

export function loopArea(loop: Loop): number {
  return Math.abs(signedArea2(loop)) / 2;
}

/** Material area of a shape: outer area minus hole areas, in mm². */
export function shapeArea(shape: Shape): number {
  return loopArea(shape.outer) - shape.holes.reduce((sum, h) => sum + loopArea(h), 0);
}

function oriented(loop: Loop, ccw: boolean): Loop {
  return signedArea2(loop) > 0 === ccw ? loop.slice() : loop.slice().reverse();
}

/** Outer counter-clockwise, holes clockwise. */
export function normalise(shape: Shape): Shape {
  return { outer: oriented(shape.outer, true), holes: shape.holes.map((h) => oriented(h, false)) };
}

/** Segments per full circle so that the chord error is at most 0.01 mm, at least 32. */
export function circleSegments(radius: number, tolerance = 0.01): number {
  if (radius <= tolerance) return 32;
  const n = Math.ceil(Math.PI / Math.acos(1 - tolerance / radius));
  return Math.max(32, n);
}

export function circle(radius: number, cx = 0, cy = 0, segments = circleSegments(radius)): Loop {
  const out: Loop = [];
  for (let i = 0; i < segments; i++) {
    const t = (2 * Math.PI * i) / segments;
    out.push({ x: cx + radius * Math.cos(t), y: cy + radius * Math.sin(t) });
  }
  return out;
}

export function rect(x0: number, y0: number, x1: number, y1: number): Loop {
  return [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
  ];
}

/** Arc points from angle a0 to a1 (radians, counter-clockwise when a1 > a0), both ends included. */
export function arc(cx: number, cy: number, radius: number, a0: number, a1: number): Loop {
  const n = Math.max(2, Math.ceil((circleSegments(radius) * Math.abs(a1 - a0)) / (2 * Math.PI)));
  const out: Loop = [];
  for (let i = 0; i <= n; i++) {
    const t = a0 + ((a1 - a0) * i) / n;
    out.push({ x: cx + radius * Math.cos(t), y: cy + radius * Math.sin(t) });
  }
  return out;
}

export interface DBore {
  /** Nominal shaft diameter, mm. */
  diameter: number;
  /** Depth of the flat below the round, mm. A 6 mm shaft with a 0.5 mm flat measures 5.5 mm across the flat. */
  flatDepth: number;
}

/**
 * D-shaped loop: a circle of radius d/2 + clearance cut by a flat at distance
 * d/2 − flatDepth + clearance from the centre, on the −y side. Clearance 0 gives the
 * shaft itself; a positive clearance gives the bore that fits over it (AUT-FR-027).
 */
export function dShape(bore: DBore, clearance = 0, cx = 0, cy = 0): Loop {
  const r = bore.diameter / 2 + clearance;
  const f = bore.diameter / 2 - bore.flatDepth + clearance;
  if (!(bore.flatDepth > 0) || !(f > 0) || f >= r) {
    throw new RangeError(`A D-flat ${bore.flatDepth} mm deep does not fit a ${bore.diameter} mm shaft.`);
  }
  const half = Math.acos(f / r);
  // From the right end of the flat, counter-clockwise round the top to its left end.
  const a0 = -Math.PI / 2 + half;
  const a1 = (3 * Math.PI) / 2 - half;
  return arc(cx, cy, r, a0, a1);
}

export function translate(loop: Loop, dx: number, dy: number): Loop {
  return loop.map((p) => ({ x: p.x + dx, y: p.y + dy }));
}

export function bounds(loop: Loop): { x0: number; y0: number; x1: number; y1: number } {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of loop) {
    x0 = Math.min(x0, p.x);
    y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x);
    y1 = Math.max(y1, p.y);
  }
  return { x0, y0, x1, y1 };
}

export function translateShape(shape: Shape, dx: number, dy: number): Shape {
  return { outer: translate(shape.outer, dx, dy), holes: shape.holes.map((h) => translate(h, dx, dy)) };
}
