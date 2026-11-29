// AUT-FR-021, AUT-FR-023, AUT-FR-026, AUT-FR-027: plates, STL and the paper template.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  camPlate,
  circle,
  type Diagram,
  dShape,
  extrude,
  layoutTemplate,
  LETTER_MM,
  meshReport,
  pagesToPdf,
  parseBinaryStl,
  rect,
  shapeArea,
  synthesize,
  toBinaryStl,
  triangulate,
} from '../core/index.ts';

const example: Diagram = {
  segments: [
    { type: 'rise', law: 'cycloidal', spanDeg: 120, lift: 20 },
    { type: 'dwell', spanDeg: 60 },
    { type: 'return', law: 'cycloidal', spanDeg: 120, lift: 20 },
    { type: 'dwell', spanDeg: 60 },
  ],
};
const profile = synthesize(example, { baseRadius: 40, tipRadius: 3 });
const key = { kind: 'd-flat', diameter: 6, flatDepth: 0.5 } as const;

const triArea = (t: { x: number; y: number }[]) =>
  ((t[1].x - t[0].x) * (t[2].y - t[0].y) - (t[1].y - t[0].y) * (t[2].x - t[0].x)) / 2;

test('triangulation covers a plate with holes exactly, every triangle counter-clockwise', () => {
  // Hand value: 40 x 30 = 1200 mm², minus two 4 x 4 squares = 1168 mm².
  const shape = { outer: rect(0, 0, 40, 30), holes: [rect(5, 5, 9, 9), rect(25, 20, 29, 24)] };
  const tris = triangulate(shape);
  assert.ok(tris.every((t) => triArea(t) > 0));
  const sum = tris.reduce((s, t) => s + triArea(t), 0);
  assert.ok(Math.abs(sum - 1168) < 1e-9, `area ${sum}`);
});

test('triangulation handles holes lined up on one vertical, as in the P1 rod guides', () => {
  // Hand value: 30 x 120 = 3600 mm², minus three 6.4 x 6.4 squares (40.96 mm² each) = 3477.12 mm².
  const sq = (y: number) => rect(-3.2, y - 3.2, 3.2, y + 3.2);
  const shape = { outer: rect(-15, -60, 15, 60), holes: [sq(-40), sq(0), sq(40)] };
  const tris = triangulate(shape);
  assert.ok(tris.every((t) => triArea(t) > 0));
  const sum = tris.reduce((s, t) => s + triArea(t), 0);
  assert.ok(Math.abs(sum - 3477.12) < 1e-9, `area ${sum}`);
  assert.equal(meshReport(extrude(shape, 6)).watertight, true);
});

test('AUT-FR-026: an extruded plate is closed, wound outward, and has area x thickness volume', () => {
  // Hand value: 20 x 10 x 6 mm block with a 4 x 4 mm square hole: (200 − 16) x 6 = 1104 mm³.
  const block = extrude({ outer: rect(0, 0, 20, 10), holes: [rect(8, 3, 12, 7)] }, 6);
  const r = meshReport(block);
  assert.equal(r.watertight, true);
  assert.ok(Math.abs(r.volume - 1104) < 1e-9, `volume ${r.volume}`);
  assert.deepEqual([r.min[2], r.max[2]], [0, 6]);
});

test('AUT-FR-026: the cam plate STL is watertight, 6 mm thick by default and 1:1 in mm', () => {
  const shape = camPlate(profile, { keying: key });
  const mesh = extrude(shape);
  const r = meshReport(mesh);
  assert.equal(r.watertight, true);
  assert.equal(r.max[2] - r.min[2], 6);
  assert.ok(Math.abs(r.volume - shapeArea(shape) * 6) < 1e-6 * r.volume);
  // θ = 0 (base circle, 40 mm) is on +y. The full-lift dwell (120° to 180°) includes θ = 180°,
  // which sits at polar −90°, so the cam reaches 40 + 20 = 60 mm on −y.
  assert.ok(Math.abs(r.max[1] - 40) < 1e-9, `top of cam ${r.max[1]}`);
  assert.ok(Math.abs(r.min[1] + 60) < 1e-9, `bottom of cam ${r.min[1]}`);
});

test('AUT-FR-026: binary STL round-trips facet count and geometry at float32 precision', () => {
  const mesh = extrude({ outer: circle(10), holes: [] }, 3);
  const bytes = toBinaryStl(mesh, 'disc');
  assert.equal(bytes.byteLength, 84 + 50 * mesh.length);
  const back = parseBinaryStl(bytes);
  assert.equal(back.length, mesh.length);
  const r = meshReport(back);
  assert.equal(r.watertight, true);
  assert.ok(Math.abs(r.volume - meshReport(mesh).volume) < 1e-3);
});

test('AUT-FR-027: fit clearance widens the D-bore by the clearance on every side', () => {
  const across = (l: { x: number; y: number }[]) => {
    const ys = l.map((p) => p.y);
    const xs = l.map((p) => p.x);
    return { round: Math.max(...xs) - Math.min(...xs), flat: Math.max(...ys) - Math.min(...ys) };
  };
  const shaft = across(dShape(key, 0));
  // Arcs are sampled with at most 0.01 mm chord error, so a measured width may be 0.02 mm short.
  const near = (got: number, want: number) => got <= want + 1e-9 && got >= want - 0.02;
  assert.ok(near(shaft.round, 6) && near(shaft.flat, 5.5), JSON.stringify(shaft));
  const bore = across(dShape(key, 0.2));
  assert.ok(near(bore.round, 6.4) && near(bore.flat, 5.9), JSON.stringify(bore));
  // Default clearance is 0.2 mm; the plate's bore is that D.
  const plate = camPlate(profile, { keying: key });
  assert.ok(near(across(plate.holes[0]).flat, 5.9));
  assert.throws(() => camPlate(profile, { keying: key, clearance: -0.1 }), RangeError);
});

test('AUT-FR-021: zero and 90° marks sit under the follower at those cam angles', () => {
  const plate = camPlate(profile, {
    keying: key,
    marks: [
      { angleDeg: 0, radius: 30, diameter: 3 },
      { angleDeg: 90, radius: 30, diameter: 1.5 },
    ],
  });
  const centre = (l: { x: number; y: number }[]) => ({
    x: l.reduce((s, p) => s + p.x, 0) / l.length,
    y: l.reduce((s, p) => s + p.y, 0) / l.length,
  });
  const zero = centre(plate.holes[1]);
  const ninety = centre(plate.holes[2]);
  assert.ok(Math.abs(zero.x) < 1e-9 && Math.abs(zero.y - 30) < 1e-9);
  assert.ok(Math.abs(ninety.x - 30) < 1e-9 && Math.abs(ninety.y) < 1e-9);
  assert.throws(() => camPlate(profile, { keying: key, marks: [{ angleDeg: 0, radius: 39, diameter: 3 }] }), RangeError);
});

test('AUT-FR-021: phaseDeg turns the outline and marks by −phase and leaves the D-bore where it is', () => {
  const marks = [{ angleDeg: 0, radius: 30, diameter: 3 }];
  const plain = camPlate(profile, { keying: key, marks });
  const turned = camPlate(profile, { keying: key, marks, phaseDeg: 90 });
  // Hand value: turning by −90° (clockwise) takes (x, y) to (y, −x), so the zero mark at
  // (0, 30) moves to (30, 0) and the outline's θ = 0 point (0, 40) moves to (40, 0).
  const c = turned.holes[1].reduce((s, p) => ({ x: s.x + p.x / turned.holes[1].length, y: s.y + p.y / turned.holes[1].length }), { x: 0, y: 0 });
  assert.ok(Math.abs(c.x - 30) < 1e-9 && Math.abs(c.y) < 1e-9, `mark at ${c.x}, ${c.y}`);
  assert.ok(Math.abs(turned.outer[0].x - 40) < 1e-9 && Math.abs(turned.outer[0].y) < 1e-9, `θ = 0 at ${turned.outer[0].x}, ${turned.outer[0].y}`);
  assert.deepEqual(turned.holes[0], plain.holes[0]);
  assert.ok(Math.abs(shapeArea(turned) - shapeArea(plain)) < 1e-6);
});

test('AUT-FR-021: two-pin keying gives a round bore and two pin holes', () => {
  const plate = camPlate(profile, { keying: { kind: 'two-pin', diameter: 6, pinDiameter: 3, pinPitchRadius: 10 }, clearance: 0 });
  assert.equal(plate.holes.length, 3);
  assert.equal(meshReport(extrude(plate)).watertight, true);
});

test('AUT-FR-023: template pages are US Letter with a 50 mm scale bar, and parts stay 1:1', () => {
  const shape = { outer: rect(0, 0, 80, 40), holes: [] };
  const pages = layoutTemplate([{ label: 'block', shape }], { title: 'Test' });
  assert.equal(pages.length, 1);
  const lines = pages[0].marks.filter((m) => m.kind === 'line');
  const bar = lines.find((m) => m.points.length === 2 && m.points[0].y === m.points[1].y && m.width === 0.4)!;
  assert.equal(bar.points[1].x - bar.points[0].x, 50);
  const block = lines.find((m) => m.closed)!;
  const xs = block.points.map((p) => p.x);
  const ys = block.points.map((p) => p.y);
  assert.equal(Math.max(...xs) - Math.min(...xs), 80);
  assert.equal(Math.max(...ys) - Math.min(...ys), 40);
  for (const m of pages[0].marks) {
    const pts = m.kind === 'line' ? m.points : [m.at];
    for (const p of pts) assert.ok(p.x >= 0 && p.x <= LETTER_MM.width && p.y >= 0 && p.y <= LETTER_MM.height);
  }
});

test('AUT-FR-023: the template refuses a part too big for the page and starts new pages when full', () => {
  assert.throws(() => layoutTemplate([{ label: 'big', shape: { outer: rect(0, 0, 250, 10), holes: [] } }], { title: 'T' }), RangeError);
  // 90 mm squares: two per row (90 + 8 + 90 = 188 of 191.9 mm) and two rows per page, so 9 need 3 pages.
  const parts = Array.from({ length: 9 }, (_, i) => ({ label: `p${i}`, shape: { outer: rect(0, 0, 90, 90), holes: [] } }));
  assert.equal(layoutTemplate(parts, { title: 'T' }).length, 3);
});

test('AUT-FR-023: the PDF has one Letter page per template page and a correct cross-reference table', () => {
  const pages = layoutTemplate([{ label: 'a', shape: { outer: rect(0, 0, 10, 10), holes: [] } }], { title: 'T (x)' });
  const pdf = new TextDecoder().decode(pagesToPdf([...pages, ...pages]));
  assert.ok(pdf.startsWith('%PDF-1.4'));
  assert.match(pdf, /\/Count 2 /);
  assert.equal((pdf.match(/\/MediaBox \[0 0 612\.00 792\.00\]/g) ?? []).length, 2);
  const xref = Number(pdf.match(/startxref\n(\d+)/)![1]);
  assert.ok(pdf.slice(xref).startsWith('xref'));
  const offsets = [...pdf.slice(xref).matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]));
  offsets.forEach((o, i) => assert.ok(pdf.slice(o).startsWith(`${i + 1} 0 obj`), `object ${i + 1}`));
  assert.match(pdf, /\(T \\\(x\\\) \\\(page 1\\\)\) Tj/);
});
