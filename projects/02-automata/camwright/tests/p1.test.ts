// AUT-FR-030 (P1): the printed and wooden P1 parts fit together and clear each other.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bounds, extrude, meshReport, synthesize } from '../core/index.ts';
import * as P from '../scripts/p1-parts.ts';

const design = JSON.parse(readFileSync(new URL('../../designs/p1.json', import.meta.url), 'utf8'));
const profile = synthesize(design.diagram, { baseRadius: design.baseRadius, tipRadius: design.tipRadius });
const opts = { profile, keying: design.plate.keying, clearance: design.plate.printClearance, marks: design.plate.marks };
const parts = P.p1Parts(opts);
const maxR = Math.max(...profile.samples.map((s) => Math.hypot(s.profile.x, s.profile.y)));
const pitch = profile.samples.map((s) => s.pitchRadius);

test('P1: the cam turns clear of the base and the lower guide', () => {
  assert.ok(Math.abs(maxR - 60) < 1e-6); // base 40 + lift 20
  assert.ok(P.SHAFT_Z - maxR >= 5, 'cam clears the base');
  assert.ok(P.LOWER_GUIDE_Z - (P.SHAFT_Z + maxR) >= 5, 'cam clears the lower guide');
});

test('P1: the follower tip stays below the lower guide and the disc stays above the upper guide', () => {
  const tipBottomHighest = P.SHAFT_Z + Math.max(...pitch) - P.TIP_R;
  assert.ok(P.LOWER_GUIDE_Z - tipBottomHighest >= 5, `gap ${P.LOWER_GUIDE_Z - tipBottomHighest}`);
  const discBottomLowest = P.SHAFT_Z + Math.min(...pitch) + P.DISC_CENTRE - Math.sqrt(P.DISC_R ** 2 - (P.BAR / 2) ** 2);
  assert.ok(discBottomLowest - (P.UPPER_GUIDE_Z + P.T) >= 5, `gap ${discBottomLowest - (P.UPPER_GUIDE_Z + P.T)}`);
});

test('P1: the follower slides in the guide hole, and cam and follower fit between the uprights', () => {
  const hole = bounds(P.guide(opts.clearance).holes[0]);
  assert.ok(Math.abs(hole.x1 - hole.x0 - (P.BAR + 2 * opts.clearance)) < 1e-9);
  assert.ok(P.T < P.SPAN);
  const tab = bounds(P.guide(0).outer);
  assert.equal(tab.y1 - tab.y0, P.SPAN + 2 * P.T); // tabs pass through both uprights
});

test('P1: the shaft is long enough for collar, uprights, gap and crank', () => {
  assert.ok(P.SHAFT_LENGTH >= 4 * P.T + P.SPAN + 2);
});

test('P1: every printed part is watertight and fits a 180 x 180 mm bed lying flat', () => {
  for (const part of parts) {
    const r = meshReport(extrude(part.shape, part.thickness));
    assert.equal(r.watertight, true, part.name);
    const dims = [r.max[0] - r.min[0], r.max[1] - r.min[1], r.max[2] - r.min[2]].sort((a, b) => b - a);
    assert.ok(dims[0] <= 180, `${part.name} is ${dims[0].toFixed(1)} mm long`);
  }
});
