// Extruded flat plates as triangle meshes and binary STL, in millimetres at 1:1
// (AUT-FR-026). Plates lie on z = 0 so they print flat with no supports.

import { normalise, type Shape } from './shape.ts';
import { triangulate } from './triangulate.ts';

export type Vec3 = [number, number, number];
export type Facet = [Vec3, Vec3, Vec3];

export const DEFAULT_PLATE_THICKNESS_MM = 6;

/** Closed mesh of the shape extruded from z = 0 to z = thickness, facets wound outward. */
export function extrude(shape: Shape, thickness: number = DEFAULT_PLATE_THICKNESS_MM): Facet[] {
  if (!(thickness > 0)) throw new RangeError(`Thickness is ${thickness} mm; it must be above 0 mm.`);
  const s = normalise(shape);
  const out: Facet[] = [];
  for (const [a, b, c] of triangulate(s)) {
    out.push([
      [a.x, a.y, thickness],
      [b.x, b.y, thickness],
      [c.x, c.y, thickness],
    ]);
    out.push([
      [a.x, a.y, 0],
      [c.x, c.y, 0],
      [b.x, b.y, 0],
    ]);
  }
  for (const loop of [s.outer, ...s.holes]) {
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i];
      const q = loop[(i + 1) % loop.length];
      const p0: Vec3 = [p.x, p.y, 0];
      const q0: Vec3 = [q.x, q.y, 0];
      const p1: Vec3 = [p.x, p.y, thickness];
      const q1: Vec3 = [q.x, q.y, thickness];
      out.push([p0, q0, q1], [p0, q1, p1]);
    }
  }
  return out;
}

/** Maps (x, y, z) to new axes; an even permutation keeps facets wound outward. */
export function permuteAxes(mesh: Facet[], order: [0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2]): Facet[] {
  const even = ['0,1,2', '1,2,0', '2,0,1'].includes(order.join(','));
  if (!even) throw new RangeError('Only even axis permutations keep the mesh wound outward.');
  return mesh.map((f) => f.map((v) => [v[order[0]], v[order[1]], v[order[2]]] as Vec3) as Facet);
}

export function translateMesh(mesh: Facet[], d: Vec3): Facet[] {
  return mesh.map((f) => f.map((v) => [v[0] + d[0], v[1] + d[1], v[2] + d[2]] as Vec3) as Facet);
}

function normal(f: Facet): Vec3 {
  const [a, b, c] = f;
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n: Vec3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const l = Math.hypot(...n) || 1;
  return [n[0] / l, n[1] / l, n[2] / l];
}

/** Binary STL: 80-byte header, facet count, 50 bytes per facet. Units are millimetres. */
export function toBinaryStl(mesh: Facet[], name: string): Uint8Array {
  const buf = new ArrayBuffer(84 + 50 * mesh.length);
  const view = new DataView(buf);
  const header = `camwright ${name} units=mm`.slice(0, 80);
  for (let i = 0; i < header.length; i++) view.setUint8(i, header.charCodeAt(i) & 0x7f);
  view.setUint32(80, mesh.length, true);
  let o = 84;
  for (const f of mesh) {
    for (const v of [normal(f), ...f]) {
      view.setFloat32(o, v[0], true);
      view.setFloat32(o + 4, v[1], true);
      view.setFloat32(o + 8, v[2], true);
      o += 12;
    }
    view.setUint16(o, 0, true);
    o += 2;
  }
  return new Uint8Array(buf);
}

/** Reads a binary STL back into facets (float32 precision). */
export function parseBinaryStl(bytes: Uint8Array): Facet[] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const n = view.getUint32(80, true);
  if (bytes.byteLength !== 84 + 50 * n) throw new Error(`STL size ${bytes.byteLength} does not match ${n} facets.`);
  const out: Facet[] = [];
  for (let i = 0; i < n; i++) {
    const o = 84 + 50 * i + 12;
    const v = (k: number): Vec3 => [
      view.getFloat32(o + 12 * k, true),
      view.getFloat32(o + 12 * k + 4, true),
      view.getFloat32(o + 12 * k + 8, true),
    ];
    out.push([v(0), v(1), v(2)]);
  }
  return out;
}

export interface MeshReport {
  facets: number;
  /** Every edge is used once in each direction: closed and consistently wound. */
  watertight: boolean;
  /** Enclosed volume in mm³ (positive when facets face outward). */
  volume: number;
  min: Vec3;
  max: Vec3;
}

export function meshReport(mesh: Facet[]): MeshReport {
  const key = (v: Vec3) => v.join(',');
  const edges = new Map<string, number>();
  let volume = 0;
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const f of mesh) {
    for (let i = 0; i < 3; i++) {
      const e = `${key(f[i])}>${key(f[(i + 1) % 3])}`;
      edges.set(e, (edges.get(e) ?? 0) + 1);
      for (let k = 0; k < 3; k++) {
        min[k] = Math.min(min[k], f[i][k]);
        max[k] = Math.max(max[k], f[i][k]);
      }
    }
    const [a, b, c] = f;
    volume +=
      (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
  }
  let watertight = true;
  for (const [e, count] of edges) {
    const [from, to] = e.split('>');
    if (count !== 1 || edges.get(`${to}>${from}`) !== 1) {
      watertight = false;
      break;
    }
  }
  return { facets: mesh.length, watertight, volume, min, max };
}
