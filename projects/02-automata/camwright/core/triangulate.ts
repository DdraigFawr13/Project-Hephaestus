// Ear-clipping triangulation of a polygon with holes, for the flat faces of an
// extruded plate (AUT-FR-026). Holes are joined to the outer loop by bridge edges,
// then ears are clipped. O(n²) per pass; fine for a few thousand points.

import type { Point } from './profile.ts';
import { normalise, type Shape } from './shape.ts';

export type Triangle = [Point, Point, Point];

const cross = (a: Point, b: Point, c: Point) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

function segmentsCross(p1: Point, p2: Point, q1: Point, q2: Point): boolean {
  // Proper crossing only; segments that share an end point do not count.
  if (same(p1, q1) || same(p1, q2) || same(p2, q1) || same(p2, q2)) return false;
  const d1 = cross(q1, q2, p1);
  const d2 = cross(q1, q2, p2);
  const d3 = cross(p1, p2, q1);
  const d4 = cross(p1, p2, q2);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

function edgesOf(loop: Point[]): [Point, Point][] {
  return loop.map((p, i) => [p, loop[(i + 1) % loop.length]] as [Point, Point]);
}

/** True when v lies on the ray from m through q (m, q, v collinear, v on q's side). */
function alongEdge(m: Point, v: Point, q: Point): boolean {
  return cross(m, q, v) === 0 && (v.x - m.x) * (q.x - m.x) + (v.y - m.y) * (q.y - m.y) > 0;
}

/** Joins each hole to the polygon with a two-way bridge edge, giving one weakly simple loop. */
function bridgeHoles(outer: Point[], holes: Point[][]): Point[] {
  let poly = outer.slice();
  const pending = holes.map((h) => h.slice());
  // Rightmost holes first, so a bridge never has to pass a hole not yet joined.
  pending.sort((a, b) => Math.max(...b.map((p) => p.x)) - Math.max(...a.map((p) => p.x)));
  for (let k = 0; k < pending.length; k++) {
    const hole = pending[k];
    let mi = 0;
    for (let i = 1; i < hole.length; i++) if (hole[i].x > hole[mi].x) mi = i;
    const m = hole[mi];
    const blockers = [...edgesOf(poly), ...pending.slice(k).flatMap(edgesOf)];
    let best = -1;
    let bestD = Infinity;
    for (let i = 0; i < poly.length; i++) {
      const v = poly[i];
      if (v.x < m.x) continue; // m is the hole's rightmost point, so a bridge to the right leaves the hole
      const d = (v.x - m.x) ** 2 + (v.y - m.y) ** 2;
      if (d >= bestD) continue;
      if (blockers.some(([a, b]) => segmentsCross(m, v, a, b))) continue;
      // The bridge must leave v into the polygon's interior: v's corner must contain m.
      const prev = poly[(i - 1 + poly.length) % poly.length];
      const next = poly[(i + 1) % poly.length];
      // A bridge that runs along one of the hole's own edges at m overlaps that edge, which
      // the crossing test cannot see (it shares m). Skip such v; a farther vertex works.
      if (alongEdge(m, v, hole[(mi + 1) % hole.length]) || alongEdge(m, v, hole[(mi - 1 + hole.length) % hole.length])) continue;
      const convex = cross(prev, v, next) > 0;
      const left1 = cross(prev, v, m) > 0;
      const left2 = cross(v, next, m) > 0;
      if (convex ? !(left1 && left2) : !(left1 || left2)) continue;
      best = i;
      bestD = d;
    }
    if (best < 0) throw new Error('Could not join a hole to the outline; is the hole inside the shape?');
    const v = poly[best];
    const holeFromM = [...hole.slice(mi), ...hole.slice(0, mi), m];
    poly = [...poly.slice(0, best + 1), ...holeFromM, v, ...poly.slice(best + 1)];
  }
  return poly;
}

function inTriangle(p: Point, a: Point, b: Point, c: Point): boolean {
  return cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;
}

/** Triangles covering the shape, each counter-clockwise. */
export function triangulate(shape: Shape): Triangle[] {
  const { outer, holes } = normalise(shape);
  let pts = bridgeHoles(outer, holes);
  // Drop repeated neighbours.
  pts = pts.filter((p, i) => !same(p, pts[(i + 1) % pts.length]));
  const tris: Triangle[] = [];
  const idx = pts.map((_, i) => i);
  let guard = 0;
  let i = 0;
  while (idx.length > 3) {
    if (guard++ > idx.length) throw new Error('Triangulation found no ear; the outline may cross itself.');
    const n = idx.length;
    const a = pts[idx[(i - 1 + n) % n]];
    const b = pts[idx[i % n]];
    const c = pts[idx[(i + 1) % n]];
    const area = cross(a, b, c);
    let ear = false;
    if (same(a, c)) {
      idx.splice(i % n, 1); // a spike left by a bridge: remove without a triangle
      guard = 0;
      i = i % idx.length;
      continue;
    }
    // A straight-through vertex (area 0) is never an ear: cutting it would leave the
    // vertex on a face edge, a T-junction that breaks the mesh's edge pairing.
    if (area > 0) {
      ear = true;
      for (const j of idx) {
        const p = pts[j];
        if (same(p, a) || same(p, b) || same(p, c)) continue;
        if (inTriangle(p, a, b, c)) {
          ear = false;
          break;
        }
      }
    }
    if (ear) {
      tris.push([a, b, c]);
      idx.splice(i % n, 1);
      guard = 0;
      i = i % idx.length;
    } else {
      i = (i + 1) % n;
    }
  }
  if (idx.length === 3) {
    const [a, b, c] = idx.map((j) => pts[j]);
    if (cross(a, b, c) > 0) tris.push([a, b, c]);
  }
  return tris;
}
