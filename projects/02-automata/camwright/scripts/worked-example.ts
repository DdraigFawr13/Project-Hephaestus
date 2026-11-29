// Charter section 12, task 4: the M0 worked example. Reads designs/m0-worked-example.json,
// prints the checks for each tip radius, and writes one SVG per tip radius next to it.
// Run: npm run example
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHECK_NOTICE, checkContinuity, checkPressureAngle, checkUndercut, profileToSvg, synthesize } from '../core/index.ts';

const designs = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'designs');
const design = JSON.parse(readFileSync(join(designs, 'm0-worked-example.json'), 'utf8'));

console.log(CHECK_NOTICE);
for (const tipRadius of design.tipRadiiToReport as number[]) {
  const profile = synthesize(design.diagram, { baseRadius: design.baseRadius, tipRadius, stepDeg: design.stepDeg });
  const pa = checkPressureAngle(profile);
  const uc = checkUndercut(profile);
  const minCam = Math.min(...profile.samples.filter((s) => s.pitchCurvature > 0).map((s) => s.pitchCurvature - tipRadius));
  console.log(`\nBase circle ${design.baseRadius} mm, tip radius ${tipRadius} mm, step ${profile.params.stepDeg}°`);
  console.log(`  Max pressure angle: ${pa.maxAbsDeg.toFixed(3)}° at ${pa.atDeg}° (limit ${pa.limitDeg}°, ${pa.ok ? 'pass' : 'FAIL'})`);
  console.log(`  Min convex pitch-curve radius: ${uc.minConvexRadius.toFixed(3)} mm at ${uc.atDeg}° (${uc.ok ? 'no undercut' : 'UNDERCUT'})`);
  console.log(`  Min convex cam-surface radius: ${minCam.toFixed(3)} mm`);
  const concave = profile.samples.filter((s) => s.pitchCurvature < 0);
  console.log(`  Concave samples: ${concave.length}`);
  const svg = profileToSvg(profile, `M0 worked example, tip radius ${tipRadius} mm`);
  const file = `m0-worked-example-tip${tipRadius}mm.svg`;
  writeFileSync(join(designs, file), svg);
  console.log(`  Wrote designs/${file}`);
}
const jumps = checkContinuity(design.diagram);
console.log(`\nContinuity: ${jumps.length ? jumps.map((j) => j.message).join(' ') : 'no velocity or acceleration jumps'}`);
