// M1: P1 dragon outputs from designs/p1.json (spec docs/specs/p1-dragon.md, J2).
//   pieces/p1/print/*.stl         printed prototype (AUT-FR-026, AUT-FR-027), plus a fit coupon
//   pieces/p1/template/*.pdf|svg  paper template: angle dial and lever protractor for
//                                 measuring, flat parts for the wooden build at M3 (AUT-FR-023)
//   pieces/p1/levers.json         lever table, read by checks/m1_check.py
//   pieces/p1/p1-assembly.svg     assembly drawing at shaft angles 0°, 60° and 120°
// Prints the cam and lever tables and exits with code 1 if any cam or lever check fails.
// Run: npm run p1
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  angleDial,
  CHECK_NOTICE,
  dShape,
  extrude,
  type Facet,
  layoutTemplate,
  meshReport,
  pagesToPdf,
  pageToSvg,
  permuteAxes,
  shapeArea,
  type TemplatePart,
  toBinaryStl,
  translateMesh,
} from '../core/index.ts';
import { assemblySvg } from './p1-drawing.ts';
import * as P from './p1-parts.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const design: P.Design = JSON.parse(readFileSync(join(root, 'designs', 'p1.json'), 'utf8'));
const pieceDir = join(root, 'pieces', 'p1');
const printDir = join(pieceDir, 'print');
const templateDir = join(pieceDir, 'template');
for (const d of [printDir, templateDir]) {
  rmSync(d, { recursive: true, force: true });
  mkdirSync(d, { recursive: true });
}

const motions = P.solve(design);
let failed = false;

console.log(CHECK_NOTICE);
console.log('\nCams (pressure-angle limit 30°, AUT-FR-011; undercut, AUT-FR-012):');
for (const m of motions) {
  const ok = m.pressure.ok && m.undercut.ok;
  failed ||= !ok;
  const lift = Math.max(...m.profile.samples.map((s) => s.s));
  console.log(
    `  ${m.spec.name.padEnd(5)} y ${String(m.spec.y).padStart(3)}, phase ${String(m.spec.phaseDeg).padStart(2)}°, base ${m.spec.baseRadius} mm, lift ${lift.toFixed(1)} mm: ` +
      `max pressure angle ${m.pressure.maxAbsDeg.toFixed(2)}°, min convex pitch radius ${m.undercut.minConvexRadius.toFixed(2)} mm, ${ok ? 'pass' : 'FAIL'}`,
  );
}

console.log('\nLevers (contact-angle limit 30°, AUT-FR-016; contact kept 1 mm inside the face):');
for (const m of motions) {
  const near = Math.min(...m.lever.contactMm);
  const far = Math.max(...m.lever.contactMm);
  const onFace = near - m.face[0] >= 1 && m.face[1] - far >= 1;
  const ok = m.lever.ok && onFace;
  failed ||= !ok;
  console.log(
    `  ${m.spec.name.padEnd(5)} a ${m.spec.lever.a} mm, e ${m.spec.lever.faceOffset} mm, pivot z ${m.spec.lever.pivotZ} mm, rod ${m.rodLength.toFixed(3)} mm: ` +
      `${m.lever.minDeg.toFixed(2)}° to ${m.lever.maxDeg.toFixed(2)}° (swing ${m.lever.swingDeg.toFixed(2)}°), ` +
      `contact ${near.toFixed(1)} to ${far.toFixed(1)} mm on a ${m.face[0]} to ${m.face[1]} mm face, ${ok ? 'pass' : 'FAIL'}`,
  );
}

// Lever table for the independent check and for measuring: every 5° of shaft angle.
const levers = motions.map((m) => ({
  name: m.spec.name,
  phaseDeg: m.spec.phaseDeg,
  ...m.spec.lever,
  rodLength: Number(m.rodLength.toFixed(4)),
  minDeg: Number(m.lever.minDeg.toFixed(4)),
  maxDeg: Number(m.lever.maxDeg.toFixed(4)),
  angleDegByShaft: Array.from({ length: 72 }, (_, i) => ({
    shaftDeg: 5 * i,
    liftMm: Number(m.profile.samples[P.sampleAt(m, 5 * i)].s.toFixed(4)),
    angleDeg: Number(P.leverAngle(m, 5 * i).toFixed(4)),
  })),
}));
writeFileSync(join(pieceDir, 'levers.json'), `${JSON.stringify({ shaftZ: design.shaftZ, tipRadius: design.tipRadius, levers }, null, 1)}\n`);

// Printed prototype.
const c = design.plate.printClearance;
console.log(`\nSTL files (fit clearance ${c} mm per side):`);
let volume = 0;
const write = (name: string, mesh: Facet[], count = 1) => {
  const r = meshReport(mesh);
  if (!r.watertight) failed = true;
  writeFileSync(join(printDir, `${name}.stl`), toBinaryStl(mesh, name));
  const size = r.max.map((v, k) => (v - r.min[k]).toFixed(1)).join(' x ');
  volume += (count * r.volume) / 1000;
  console.log(`  ${name}.stl  ${r.facets} facets, ${size} mm, volume ${(r.volume / 1000).toFixed(2)} cm³, ${r.watertight ? 'watertight' : 'NOT WATERTIGHT'}`);
  return r;
};
for (const part of P.p1Parts(design, motions, c)) {
  const r = write(part.count > 1 ? `${part.name}-x${part.count}` : part.name, P.partMesh(part), part.count);
  if (part.make === 'extrude' || part.make === 'standing' || part.make === 'shaft') {
    const expected = shapeArea(part.shape) * part.thickness;
    if (Math.abs(r.volume - expected) > 1e-6 * expected) throw new Error(`${part.name}: volume ${r.volume} differs from ${expected}`);
  }
}
const k = design.plate.keying;
write('fit-coupon', P.onBed(extrude(P.coupon(k), 4), false));
write('fit-coupon-peg', P.onBed(permuteAxes(extrude({ outer: dShape(k, 0), holes: [] }, 15), [2, 0, 1]), false));
console.log(`  Coupon clearances, by dot count: ${P.COUPON_CLEARANCES.map((v, i) => `${i + 1} dot${i ? 's' : ''} = ${v} mm`).join(', ')}`);
console.log(`  Pin holes, left to right: ${P.COUPON_PIN_HOLES.join(', ')} mm. Slot: 7.0 mm.`);
console.log(`  Solid volume of all parts, counts included: ${volume.toFixed(1)} cm³`);

// Paper template: measuring aids first, then the flat parts at nominal size for M3.
const flat = P.p1Parts(design, motions, 0).filter((p) => p.make === 'extrude' && p.thickness === P.T);
const parts: TemplatePart[] = [angleDial(35), P.leverProtractor(35), ...flat.map((p) => ({ label: p.label, shape: p.shape, count: p.count }))];
const pages = layoutTemplate(parts, {
  title: 'Camwright P1 dragon template',
  notes: [
    'Angle dial and lever protractor: for measuring the print. Parts: nominal size, for the wooden build at M3.',
    'Cutting wood: wear eye protection and clamp the work (AUT-SR-001, SR-002).',
  ],
});
pages.forEach((page, i) => writeFileSync(join(templateDir, `p1-template-page${i + 1}.svg`), pageToSvg(page)));
writeFileSync(join(templateDir, 'p1-template.pdf'), pagesToPdf(pages));
console.log(`\nTemplate: ${pages.length} US Letter pages, pieces/p1/template/p1-template.pdf`);

writeFileSync(join(pieceDir, 'p1-assembly.svg'), assemblySvg(design, motions, [0, 60, 120]));
console.log('Assembly drawing: pieces/p1/p1-assembly.svg');

console.log('\nDesigned lift (mm) and lever angle (°) at each 30° of the crank dial:');
console.log(`  dial  ${motions.map((m) => `${m.spec.name} lift, angle`.padEnd(20)).join('')}`);
for (let a = 0; a < 360; a += 30) {
  const cols = motions.map((m) => `${m.profile.samples[P.sampleAt(m, a)].s.toFixed(2).padStart(6)} ${P.leverAngle(m, a).toFixed(1).padStart(6)}`.padEnd(20));
  console.log(`  ${String(a).padStart(3)}°  ${cols.join('')}`);
}

if (failed) {
  console.error('\nFAIL: a cam, lever or mesh check failed (see above).');
  process.exit(1);
}
