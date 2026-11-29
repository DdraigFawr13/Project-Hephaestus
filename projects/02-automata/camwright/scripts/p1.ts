// M1: P1 outputs from designs/p1.json.
//   pieces/p1/print/*.stl        printed prototype (AUT-FR-026, AUT-FR-027), plus a fit coupon
//   pieces/p1/template/*.pdf|svg paper template for the wooden P1 (AUT-FR-023)
// Prints the checks, a mesh report per STL and the designed-lift table for measuring.
// Run: npm run p1
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  angleDial,
  CHECK_NOTICE,
  dShape,
  checkPressureAngle,
  checkUndercut,
  evaluate,
  extrude,
  type Facet,
  layoutTemplate,
  meshReport,
  pagesToPdf,
  pageToSvg,
  permuteAxes,
  shapeArea,
  synthesize,
  type TemplatePart,
  toBinaryStl,
  translateMesh,
} from '../core/index.ts';
import { assemblySvg, COUPON_CLEARANCES, coupon, p1Parts } from './p1-parts.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const design = JSON.parse(readFileSync(join(root, 'designs', 'p1.json'), 'utf8'));
const printDir = join(root, 'pieces', 'p1', 'print');
const templateDir = join(root, 'pieces', 'p1', 'template');
mkdirSync(printDir, { recursive: true });
mkdirSync(templateDir, { recursive: true });

const profile = synthesize(design.diagram, { baseRadius: design.baseRadius, tipRadius: design.tipRadius, stepDeg: design.stepDeg });
const pa = checkPressureAngle(profile);
const uc = checkUndercut(profile);
console.log(CHECK_NOTICE);
console.log(`Max pressure angle ${pa.maxAbsDeg.toFixed(3)}° (${pa.ok ? 'pass' : 'FAIL'}); min convex pitch radius ${uc.minConvexRadius.toFixed(3)} mm (${uc.ok ? 'no undercut' : 'UNDERCUT'})`);

const { keying, printClearance, marks } = design.plate;

// Printed prototype.
console.log(`\nSTL files (fit clearance ${printClearance} mm per side):`);
const write = (name: string, mesh: Facet[]) => {
  const r = meshReport(mesh);
  writeFileSync(join(printDir, `${name}.stl`), toBinaryStl(mesh, name));
  const size = r.max.map((v, k) => (v - r.min[k]).toFixed(1)).join(' x ');
  console.log(`  ${name}.stl  ${r.facets} facets, ${size} mm, volume ${(r.volume / 1000).toFixed(2)} cm³, ${r.watertight ? 'watertight' : 'NOT WATERTIGHT'}`);
  return r;
};
for (const part of p1Parts({ profile, keying, clearance: printClearance, marks })) {
  let mesh = extrude(part.shape, part.thickness);
  if (part.name === 'shaft') {
    // Lay the shaft on its flat: 2D x → y, 2D y → z, length → x; flat at the bottom.
    mesh = permuteAxes(mesh, [2, 0, 1]);
    const r = meshReport(mesh);
    mesh = translateMesh(mesh, [0, 0, -r.min[2]]);
  }
  const r = write(part.count > 1 ? `${part.name}-x${part.count}` : part.name, mesh);
  const expected = shapeArea(part.shape) * part.thickness;
  if (Math.abs(r.volume - expected) > 1e-6 * expected) throw new Error(`${part.name}: volume ${r.volume} differs from ${expected}`);
}
write('fit-coupon', extrude(coupon(keying), 4));
const peg = permuteAxes(extrude({ outer: dShape(keying, 0), holes: [] }, 15), [2, 0, 1]);
write('fit-coupon-peg', translateMesh(peg, [0, 0, -meshReport(peg).min[2]]));
console.log(`  Coupon clearances, by dot count: ${COUPON_CLEARANCES.map((c, i) => `${i + 1} dot${i ? 's' : ''} = ${c} mm`).join(', ')}`);

// Paper template for the wooden P1 (nominal sizes; cut on the line).
const wood = p1Parts({ profile, keying, clearance: 0, marks }).filter((p) => p.name !== 'shaft' && p.name !== 'handle');
const parts: TemplatePart[] = wood.map((p) => ({ label: p.label, shape: p.shape, count: p.count }));
parts.push(angleDial(35));
const pages = layoutTemplate(parts, {
  title: 'Camwright P1 template, 6 mm birch plywood',
  notes: [
    'Cut on the solid lines. Crosses mark hole centres. Wear eye protection; clamp the work (AUT-SR-001, SR-002).',
    `Cam: base circle ${design.baseRadius} mm, lift 20 mm, pin tip ${design.tipRadius} mm. Big mark = 0 deg, small mark = 90 deg.`,
  ],
});
pages.forEach((page, i) => writeFileSync(join(templateDir, `p1-template-page${i + 1}.svg`), pageToSvg(page)));
writeFileSync(join(templateDir, 'p1-template.pdf'), pagesToPdf(pages));
console.log(`\nTemplate: ${pages.length} US Letter pages, pieces/p1/template/p1-template.pdf`);

writeFileSync(join(root, 'pieces', 'p1', 'p1-assembly.svg'), assemblySvg({ profile, keying, clearance: 0, marks }, [0, 150]));
console.log('Assembly drawing: pieces/p1/p1-assembly.svg');

// Designed lift for measuring the prototype.
console.log('\nDesigned lift (mm) at each 30° dial mark:');
for (let a = 0; a < 360; a += 30) console.log(`  ${String(a).padStart(3)}°  ${evaluate(design.diagram, a).s.toFixed(2)}`);
