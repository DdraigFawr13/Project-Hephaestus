// Two printed-part meshes that a plain extrusion cannot make (AUT-FR-026). Both are
// closed and wound outward, so meshReport() calls them watertight.
//   extrudeBlind: a plate with blind holes that open on its bottom face (body pivot holes).
//   roundEndRod:  a square bar whose cam end is round in the x-z plane and whose top end
//                 is round in the y-z plane (head and tail rods, spec p1-dragon.md).

import { arc, type Facet, type Loop, normalise, type Shape, triangulate, type Vec3 } from '../core/index.ts';

/**
 * Extrudes `shape` from z = 0 to `thickness`. Each loop in `blind` is a hole from z = 0 up
 * to `depth`, closed by a ceiling; print the plate with z = 0 on the bed.
 */
export function extrudeBlind(shape: Shape, blind: Loop[], depth: number, thickness: number): Facet[] {
  if (!(depth > 0 && depth < thickness)) throw new RangeError(`Blind depth ${depth} mm must be between 0 and ${thickness} mm.`);
  const s = normalise(shape);
  const b = normalise({ outer: s.outer, holes: blind }).holes; // clockwise, like the through holes
  const out: Facet[] = [];
  for (const [p, q, r] of triangulate(s)) out.push([[p.x, p.y, thickness], [q.x, q.y, thickness], [r.x, r.y, thickness]]);
  for (const [p, q, r] of triangulate({ outer: s.outer, holes: [...s.holes, ...b] })) out.push([[p.x, p.y, 0], [r.x, r.y, 0], [q.x, q.y, 0]]);
  for (const h of b) {
    // The ceiling faces down into the hole.
    for (const [p, q, r] of triangulate({ outer: h.slice().reverse(), holes: [] })) out.push([[p.x, p.y, depth], [r.x, r.y, depth], [q.x, q.y, depth]]);
  }
  const walls = (loop: Loop, top: number) => {
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i];
      const q = loop[(i + 1) % loop.length];
      out.push([[p.x, p.y, 0], [q.x, q.y, 0], [q.x, q.y, top]], [[p.x, p.y, 0], [q.x, q.y, top], [p.x, p.y, top]]);
    }
  };
  for (const loop of [s.outer, ...s.holes]) walls(loop, thickness);
  for (const h of b) walls(h, depth);
  return out;
}

/**
 * Bar of square section 2r x 2r, in its own frame: axis along z, cam-end centre at z = 0
 * (round in x-z, radius r), top-end centre at z = length (round in y-z, radius r).
 * The solid is convex, so every facet is wound to face away from its centre.
 */
export function roundEndRod(length: number, r: number): Facet[] {
  if (!(length > 2 * r)) throw new RangeError(`Rod length ${length} mm must be above ${2 * r} mm.`);
  const bottom = arc(0, 0, r, Math.PI, 2 * Math.PI); // (x, z), from (−r, 0) to (r, 0)
  const top = arc(0, length, r, 0, Math.PI); // (y, z), from (r, L) to (−r, L)
  bottom[0] = { x: -r, y: 0 };
  bottom[bottom.length - 1] = { x: r, y: 0 };
  top[0] = { x: r, y: length };
  top[top.length - 1] = { x: -r, y: length };
  const B = (i: number, y: number): Vec3 => [bottom[i].x, y, bottom[i].y];
  const Tp = (j: number, x: number): Vec3 => [x, top[j].x, top[j].y];
  const faces: Vec3[][] = [];
  for (let i = 0; i + 1 < bottom.length; i++) faces.push([B(i, -r), B(i + 1, -r), B(i + 1, r), B(i, r)]);
  for (let j = 0; j + 1 < top.length; j++) faces.push([Tp(j, -r), Tp(j + 1, -r), Tp(j + 1, r), Tp(j, r)]);
  for (const y of [-r, r]) {
    const j = y > 0 ? 0 : top.length - 1; // the top end's edge on this face
    faces.push([...bottom.map((_, i) => B(i, y)), Tp(j, r), Tp(j, -r)]);
  }
  for (const x of [-r, r]) {
    const foot: Vec3[] = x > 0 ? [B(bottom.length - 1, -r), B(bottom.length - 1, r)] : [B(0, -r), B(0, r)];
    faces.push([...foot, ...top.map((_, j) => Tp(j, x))]);
  }
  const centre: Vec3 = [0, 0, length / 2];
  const out: Facet[] = [];
  for (const f of faces) {
    for (let k = 1; k + 1 < f.length; k++) {
      const tri: Facet = [f[0], f[k], f[k + 1]];
      const u = tri[1].map((v, n) => v - tri[0][n]);
      const w = tri[2].map((v, n) => v - tri[0][n]);
      const nrm = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const away = tri[0].map((v, n) => v - centre[n]);
      out.push(nrm[0] * away[0] + nrm[1] * away[1] + nrm[2] * away[2] >= 0 ? tri : [tri[0], tri[2], tri[1]]);
    }
  }
  return out;
}
