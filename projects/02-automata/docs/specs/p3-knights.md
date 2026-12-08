# P3 knights: a printed two-knight duel driven by pull lines

- **Status:** Draft
- **Planned in:** concepts form https://claude.ai/artifact/H56bKxRiV7TZRmsYKRVwu6 (2026-11-30), joints form https://claude.ai/artifact/2JPGYbDQeAyrd4V75mJchM (2026-11-30), 3D mock-up versions 1 to 6 https://claude.ai/artifact/BwdHUcd1Cf6vyCVoR5aB7G (2026-11-30 to 2026-12-08), linkage view https://claude.ai/artifact/W8auyrGpdoYmDcGrJQ7reJ and a decision card ("Pull lines over pulleys", 2026-12-08). **Decisions:** D-05 (Proposed; S1 records it). The charter change below is proposed with this spec.

## Problem

Morgan asked for an automaton of two knights fighting that plays "multiple steps total to show a full small scene". On the forms Morgan chose: P3 as the original scene, a full duel, the loser falls flat, a 1:3 gear (3 crank turns per scene), slim realistic knights at about the dragon's size, design now and print after the dragon is measured, and "add a link check to the tool first" (a charter change). Morgan wants it to "look good" more than to keep one cam per joint.

On 2026-12-08 Morgan asked: "How will that model work with linkages since the wheels are not in line with any joints?" The mock-ups had no drive path: the cams sat on the shaft and the poses were set directly. This spec adds the drive path Morgan chose: pull lines over pulleys.

camwright today checks cams and one lever per rod (AUT-FR-016). It cannot size a horn for a line, say whether it fits in a knight, or say whether a bar linking two joints jams or copies the right angle.

## Goals

- Two printed knights, red and blue, on one hand-cranked frame. One scene takes 3 crank turns (one cam-shaft turn through a 1:3 gear).
- The scene follows the timeline in Design. In short: both lean in; red strikes overhead and blue blocks with the shield; blue strikes and red parries; red slashes; blue leans back with the sword high; red steps in and stabs level at the centre; blue kneels, then falls back from the hips with the sword dropping out to the side; red holds a victory pose; both reset.
- 14 cams at 35 mm base circle with a 3 mm pin tip. Every cam passes the 30° pressure-angle check (AUT-FR-011) with no undercut (AUT-FR-012). Every rocker passes the 30° contact-angle check (AUT-FR-016). Every horn fits between 5 mm and 15 mm radius (AUT-FR-017) and every linked bar passes the four-bar check (AUT-FR-018). `npm run p3` exits non-zero if any check fails.
- Measured on the red test knight and logged (AUT-FR-033, with joint swing added to the log): each driven joint turns within ±5° of design (assumption: ±5° allows for line stretch and print play), and the shaft turns by hand with all lines and return bands fitted.
- Every part prints in PLA on the Bambu Lab X1 Carbon (256 x 256 mm bed). The parts list names any part that needs supports.

## Non-goals

- Final motion tuning. The moments page (https://claude.ai/artifact/7dB8G76nGgZLSpFTGe7oT8) stays open; its answers and the red test print set later cam changes. The cam table below is the starting design.
- Knight or linkage display in the browser tool. That waits for the M2 screen decision.
- Linkage synthesis (finding bar lengths for a target motion), friction, force or strength analysis. The new checks only analyse a given design.
- The wooden version of P3. D-02 (cutting method) stays open; this spec covers the printed prototype only.

## Charter change (proposed; Morgan approves it with this spec, and S1 applies it to CHARTER.md)

Morgan asked for the link check on the joints form (2026-11-30), which overrides the charter's "new mechanism types go to v1.1" risk response for these two checks only.

- **Section 3, in scope, add:** "Sizing and fit check of a joint turned by a pull line from a rocker lever, and transmission-angle and output check of a given four-bar link." Linkage synthesis stays out of scope.
- **New AUT-FR-017:** "The tool **shall** compute, for a joint turned by a pull line from a rocker lever, the line travel over the full revolution, the horn radius that gives a target joint swing, and the joint angle at every sample, and flag any horn radius outside a configurable band, with a default of 5 mm to 15 mm."
- **New AUT-FR-018:** "The tool **shall** compute, for a given four-bar link driven at one joint over a range of input angles, the output angle and the transmission angle at each input, and flag any transmission angle outside a configurable band, with a default of 40° to 140°, any input at which the link cannot close, and any output that differs from a target by more than a configurable tolerance, with a default of 3°."
- **AUT-FR-032 (P3) becomes:** "An original scene of the owner's design: two printed knights duelling, driven from one shaft of at least 3 followers and 2 different motion laws through rocker levers and pull lines. A printed red test knight **shall** be built and measured before the full piece."
- **AUT-FR-033 adds:** "For a piece with levers or lines, the log **shall** also give measured joint swing compared with designed swing."
- **M4 acceptance adds:** "Line and link checks (FR-017, FR-018). Red test knight printed and measured."

## Journeys and checks

### J1 Line and link checks (S1)

- **Given** a lever report and line geometry, or a four-bar link
- **When** `lineJoint(...)` or `fourBar(...)` runs
- **Then** it returns per-sample values and the samples or sizes that break a limit.
- **Check:** `tests/linkage.test.ts`, which must fail before S1. Hand values:
  - Lever angles of −7.1° and +7.1° with b = 50 mm give a line travel of 12.36 mm (50 × (sin 7.1° + sin 7.1°)), within 0.01 mm. Using the arc (12.39 mm) must fail this test.
  - That travel with a target swing of 80° gives a horn radius of 8.85 mm, within 0.01 mm, and is not flagged.
  - b = 50 mm and a target of 15° with that travel gives 47.21 mm and is flagged; b = 10 mm gives 9.44 mm and is not (both within 0.01 mm).
  - With no target swing (a slide), it returns the travel only, with no horn radius, and is not flagged.
  - A parallelogram (ground 50, crank 20, coupler 50, rocker 20 mm) on the open branch gives output = input at inputs 30°, 90° and 150°, and a transmission angle of 90° at an input of 90°.
  - Crank 30, coupler 10, rocker 10, ground 60 mm reports every input as unable to close.
  - On that parallelogram the transmission angle equals the input angle, so inputs 39.9° and 140.1° are flagged and 40° and 140° pass. The default band is 40° to 140°.
  - On that parallelogram, a target of input + 3° passes and input + 3.1° is flagged.
  - The 14 cams in `designs/p3.json` run through `leverMotion` and `lineJoint` reproduce the rocker table in Design: cam lift, rocker swing and line travel within 0.05 mm or 0.05°, horn radius within 0.05 mm, worst pressure angle 28.0° ± 0.05°, largest contact angle 8.7° ± 0.05°.

### J2 Red test knight files (S2)

- **Given** `designs/p3.json` with the 14 cams and the red knight's rockers, lines, horns and linked bars
- **When** `npm run p3 -- --knight red` runs
- **Then** it does all of the following:
  - writes the red test rig in `pieces/p3/print/` as watertight STLs: the 8 red cams, a printed D-shaft 130 mm long with a crank handle (the dragon's shaft pattern), 8 rods, 8 rockers, a test frame that holds the shaft, rod guides, rocker pivot bar and pulley rail for z −112 to −16 mm, pulleys, the red knight's body parts, horns, spindle and drum, and a stage section 120 x 120 mm;
  - prints a cam table, a rocker table, a joint table (b, line travel, horn radius, swing) and a linked-bar table;
  - exits with code 1 if any cam, rocker, line or link check fails.
- **Check:** `tests/p3.test.ts`, which must fail before S2. It calls the exported `buildP3(design, { knight: 'red' })` and asserts: every STL is watertight; every check passes; the joint table matches the rocker table in Design within 0.1 mm and 0.1 mm of horn radius; blueKneel's rise starts before blueBody's last return starts and ends before it ends (kneel, then fall; 260° to 285° against 280° to 315°); and a design with redVisor's first rise changed to R(P,5,4) (net lift still 0) returns a failed pressure-angle check, and `node scripts/p3.ts --design <that file>` exits 1. `buildP3` catches `DiagramError` and `RangeError` from camwright and reports them as failed checks; it never throws.

### J3 Red test knight on the bench (after S2, Morgan)

- **Given** the printed red rig
- **When** Morgan turns the shaft one full turn by hand
- **Then** each driven joint moves through its swing and back with no line off its pulley. **Check:** a dated log entry in `docs/log/` with each joint's measured swing against design, the shaft turning torque felt or measured, and photos (AUT-FR-033).

### J4 Full duel files (S3)

- **Given** J3 logged
- **When** `npm run p3` runs
- **Then** it writes both knights, all 14 cams and rockers, the full frame, the crank and the 1:3 gear pair, and runs every check. **Check:** `tests/p3.test.ts` extended to both knights; the gear pair has 12 and 36 teeth, and a gear fit coupon is written.

## Decisions

- Drive the joints with pull lines from rocker levers over pulleys, not rigid rods (D-05). Morgan chose it on the decision card on 2026-12-08.
- Build and measure one test knight (red, 8 cams) before the full duel (D-05).
- Knees, heads, shield elbows and blue's sword elbow follow linked bars, not their own cams (from the mock-up rounds; Morgan asked for the look over one cam per joint).
- Every joint returns by a rubber band at the joint that pulls against the line. The band also holds each rocker down on its rod, so the rod stays on the cam (assumption: 1 mm section bands; S2 lists each with its anchor).

## Alternatives rejected

- **Rigid push rods from cams to joints**: rejected because the cams sit in a row along the shaft below the stage, while the joints sit up to 60 mm away and inside turning bodies. Rods would need a bell crank at every bend, and a rod cannot pass through a turntable spindle that turns 48°.
- **Fewer driven joints**: rejected because Morgan's feedback on every mock-up round asked for more realistic motion, not less.
- **Bowden cables (line in a sheath)**: rejected as the main drive because a sheath bent through 90° or more adds more friction than a pulley on a pin.

## Risks

- Friction. Each line passes about 5 pulleys and guides; at an assumed friction coefficient of 0.3 over about 5 rad of wrap, the line tension at the rocker is about 4.5 times the band force (estimate). Fourteen lines load the crank → printed pulleys turn on 3 mm steel pins, never fixed guides; J3 records the turning effort before S3.
- Lines stretch, so swings drift → each line ends on a screw adjuster at the rocker (S2 parts list).
- Coupling. A line that crosses a turning joint off its axis changes length when that joint turns → lines cross the turntables down the spindle axis (twist only), and cross the hips over an idler of 3 mm radius coaxial with the hip pin. Red's hip turns 15°, which moves its arm lines 0.8 mm, about 5° at an 8.9 mm horn (estimate). Blue's hip turns 90° during the fall, which moves its arm lines 4.7 mm; this adds to the arm fling Morgan liked and is accepted. The joint table lists each coupled line.
- The 1:3 gear has no tool check → S3 prints a fit coupon first, like the dragon's bore coupon.
- The knights grow to about 150 mm tall to hold the spindles and line runs (estimate) → Morgan sees the size on the S2 print before S3.
- The design numbers come from a scratch script on 2026-12-08 → S2's test reproduces them from `designs/p3.json`.

## Design

### Axes

x across the stage, y up, z along the shaft. The shaft is at y = 52 mm. The stage top is at y = 118 mm. Red stands at z = −48 mm and blue at z = +48 mm. (The dragon spec uses z for height; `leverMotion`'s `pivotZ` and `shaftZ` are heights, so they take y values here.)

### Drive path (one driven joint)

1. A cam on the shaft lifts a pin-tip rod in a guide.
2. The rod's round top pushes a rocker lever from below. Pivot pin at x = 20 mm, y = 104.5 mm; rod contact at a = 20 mm; face offset 3 mm; rod top radius 3 mm; rod length from `centredRodLength`, so the rocker swings equally either side of level.
3. The line is tied to the rocker at b = 50 mm from the pivot (b = 10 mm for redBody). The line end is on the far side of the pivot from the rod (x = 70 mm), so it drops when the rod rises. The line leaves it straight up to a pulley at x = 70 mm, y = 112 mm, so line travel is b × (sin φ − sin φmin), where φ is `leverMotion`'s angle (positive when the rod side rises).
4. From that pulley the line runs along a rail at x = 70 mm, y = 112 mm, under the stage, to the knight's z, then over a pulley up through the stage into the knight's hollow spindle, and up through the body to its horn.
5. When the cam rises, the far end of the rocker drops and pulls the line; the joint's band returns it. The band's pull lifts the far end, which presses the rocker down on the rod, so the rod stays on its cam.
6. Turntables: the turn line wraps a drum on the spindle. Red's step: the line pulls a lug under red's plinth, which slides 12.4 mm on the stage. Red's sideways swing: the line turns a bell crank at the shoulder, treated as a horn.

### Cams (from the 6th mock-up; all pass at 35 mm base circle with a 3 mm tip, worst pressure angle 28.0° on blueSword and blueKneel)

Notation: R = rise, F = return, D = dwell. P = 3-4-5 polynomial (`polynomial-345`), C = cycloidal (`cycloidal`). R(P,30,4) is a 30° rise of 4 mm. D(n) is a dwell of n°. Phase is the shaft angle in degrees at which the first segment starts; the segments then run in shaft angle order and wrap at 360°. Every list sums to 360°. On redSword, redBody, redShield, blueSword, blueShield and blueBody only, every single dwell segment of 40° or more becomes R(P, n/2, 0.6) then F(P, n/2, 0.6), a slow sway; `designs/p3.json` stores the expanded segments.

| Cam | Phase | Segments | Shaft z (mm) |
|---|---|---|---|
| redTurn | 185 | R(P,30,4) F(P,20,1) R(P,25,1) D(40) F(P,40,2) D(185) F(P,20,2) | −106 |
| redVisor | 0 | D(10) R(P,30,4) D(270) F(P,30,4) D(20) | −94 |
| redStep | 0 | D(230) R(P,30,5) D(40) F(P,40,5) D(20) | −82 |
| redShield | 0 | D(115) R(P,30,5) D(25) F(P,30,5) D(160) | −70 |
| redYaw | 215 | R(P,20,2) D(290) R(P,20,3) F(C,30,5) | −58 |
| redElbow | 265 | D(35) R(P,30,3) D(70) R(P,35,1) F(C,30,3) R(P,25,2) D(35) R(P,20,1) F(P,30,2) R(P,17,2) D(3) F(C,30,4) | −46 |
| redSword | 0 | D(40) R(P,35,5) F(C,30,5) R(P,12,0.8) F(P,13,0.8) R(P,30,3) D(15) F(P,15,1) D(15) F(P,20,0.9) D(65) R(P,35,3.9) D(5) F(P,30,5) | −34 |
| redBody | 0 | D(40) R(P,40,3) D(150) R(P,30,2) D(40) F(P,40,5) D(20) | −22 |
| blueBody | 315 | D(15) R(P,30,4) D(40) R(P,40,1.5) D(115) F(P,35,2.5) D(50) F(C,35,3) | 34 |
| blueSword | 0 | D(110) R(P,30,5) F(C,30,5) D(25) R(P,35,5) D(30) F(P,25,5) D(75) | 46 |
| blueShield | 0 | D(50) R(P,30,5) D(25) F(P,30,5) D(30) R(P,30,4) D(5) F(P,30,4) D(130) | 58 |
| blueKneel | 0 | D(260) R(P,25,5) D(45) F(P,30,5) | 70 |
| blueVisor | 0 | D(10) R(P,30,4) D(275) F(P,30,4) D(15) | 82 |
| blueTurn | 300 | D(30) R(P,30,2) D(110) R(P,30,1) F(P,30,1) D(90) F(P,40,2) | 94 |

### Scene timeline (shaft angle, approximate, read from the mock-up)

- 0° to 80°: both lean in; red's overhead strike (redSword 40° to 75°) meets blue's shield (blueShield 50° to 80°).
- 80° to 150°: blue strikes (blueSword 110° to 140°); red parries with the shield (redShield 115° to 145°).
- 150° to 230°: red slashes sideways; blue leans back with the sword high (blueBody returns 195° to 230°).
- 230° to 260°: red steps in (redStep 230° to 260°) and stabs level.
- 260° to 315°: blue kneels (blueKneel 260° to 285°), then falls back from the hips (blueBody 280° to 315°).
- 315° to 360°: red holds, then both reset.

### Rockers, lines and horns (camwright `leverMotion` and `centredRodLength`, run 2026-12-08; horn radius = line travel / target swing in radians)

| Cam | Cam lift (mm) | Rocker swing (±°) | b (mm) | Line travel (mm) | Joint, target swing, horn radius |
|---|---|---|---|---|---|
| redSword | 5.0 | 7.1 | 50 | 12.4 | shoulder 80°, 8.9 mm |
| redYaw | 5.0 | 7.1 | 50 | 12.4 | shoulder sideways 100°, 7.1 mm (bell crank) |
| redElbow | 4.0 | 5.7 | 50 | 10.0 | elbow 60°, 9.5 mm |
| redBody | 5.6 | 8.0 | 10 | 2.8 | hip 15°, 10.6 mm |
| redShield | 5.0 | 7.1 | 50 | 12.4 | shield shoulder 100°, 7.1 mm |
| redStep | 5.0 | 7.1 | 50 | 12.4 | plinth slide 12.4 mm (no horn) |
| redVisor | 4.0 | 5.7 | 50 | 10.0 | visor 75°, 7.6 mm |
| redTurn | 4.0 | 5.7 | 50 | 10.0 | turntable 48°, drum 11.9 mm |
| blueSword | 5.0 | 7.1 | 50 | 12.4 | shoulder 80°, 8.9 mm |
| blueShield | 5.0 | 7.1 | 50 | 12.4 | shield shoulder 100°, 7.1 mm (tilted hinge) |
| blueBody | 6.1 | 8.7 | 50 | 15.1 | hip 90°, 9.6 mm |
| blueKneel | 5.0 | 7.1 | 50 | 12.4 | knee 90°, 7.9 mm |
| blueVisor | 4.0 | 5.7 | 50 | 10.0 | visor 75°, 7.6 mm |
| blueTurn | 3.0 | 4.3 | 50 | 7.5 | turntable 48°, drum 8.9 mm |

Cam lift is the cam's highest minus lowest point. The largest rocker contact angle is 8.7° (blueBody), under the 30° limit. All 13 horns and drums are between 5 mm and 15 mm.

### Linked bars

A joint that follows another joint at ratio 1.0 uses a parallelogram four-bar: ground and coupler equal the distance between the two joints in the part that holds them, both cranks are 8 mm, and both cranks are mounted at 90° to the ground at the middle of the input's swing, so the transmission angle stays at 90° ± half the swing. It must pass `fourBar` over the input's full swing with the output within 3° of the input. Any other ratio uses a short line between two horns instead: ratio = input horn radius / output horn radius, and a negative ratio crosses the line in a figure of eight. The joint distances come from the knight parts the builder draws (red in S2, blue in S3).

| Output joint | Input joint | Ratio | Link |
|---|---|---|---|
| both knees (each knight) | hip | 1.0 (knee bends with the lean) | parallelogram |
| head nod (each knight) | hip | −0.5 (head stays nearer level) | crossed line, horns 5 and 10 mm |
| shield elbow (each knight) | shield shoulder | 0.6 | line, horns 6 and 10 mm |
| blue sword elbow | blue sword shoulder | 0.75 | line, horns 6 and 8 mm |

blue's knee line (blueKneel) drives the kneel directly; its linked knee bar then copies the hip only on top of it (assumption: a second horn on the knee shares the joint; S2 confirms it fits).

### New code (S1)

- `core/linkage.ts`, exported from `core/index.ts`:
  - `lineJoint(report: LeverReport, b: number, targetSwingDeg: number | null, hornBand?: [number, number])` returns `{ travelMm: number[], hornRadius: number | null, jointDeg: number[] | null, swingDeg: number | null, ok: boolean }`. travelMm[i] = b × (sin φi − sin φmin), with φ from `report.angleDeg`. hornRadius = max(travelMm) / targetSwingDeg in radians. jointDeg[i] = travelMm[i] / hornRadius in degrees, starting at 0° at the rocker's lowest angle; swingDeg = max − min of jointDeg. `ok` is false when hornRadius is outside the band, ends included with a tolerance of 1e-9, default [5, 15]. A null target (a slide) gives null horn, joint and swing, and `ok` true.
  - `fourBar(link: { ground: number; crank: number; coupler: number; rocker: number }, inputDeg: number[], opts?: { band?: [number, number]; target?: (inputDeg: number) => number; toleranceDeg?: number })` returns `{ outputDeg: (number | null)[], transmissionDeg: (number | null)[], failing: number[], ok: boolean }`. Angles are measured from the ground line (input pivot to output pivot), anticlockwise, both cranks on the same side (the open branch). The transmission angle is the angle between coupler and output crank, in 0° to 180°. An input where the loop cannot close gives `null` and is failing. The transmission angle is the interior angle at the coupler-to-output-crank joint, between the vectors from that joint to the coupler's other end and to the output pivot. Band ends count as passing and a target error of exactly the tolerance passes, both with a float tolerance of 1e-9; a target error above the tolerance (default 3°) is failing.

### Design file and script (S2)

- `designs/p3.json` (S1 creates it with `cams`, `camParams` and `rocker`; S2 adds `lines` and `links`): `{ camParams: { baseRadius: 35, tipRadius: 3, shaftY: 52 }, cams: [{ name, z, phaseDeg, diagram: { segments } }], rocker: { a: 20, pivotY: 104.5, faceOffset: 3, topRadius: 3 }, lines: { [cam]: { b, joint, targetSwingDeg | null } }, links: [{ output, input, ratio, type: 'parallelogram' | 'line', ... }] }`. Cams use the same shape as `designs/p1.json` (`phaseDeg` means cam angle = shaft angle − phaseDeg, as in `scripts/p1-parts.ts`), with the sway already expanded.
- `camwright/scripts/p3.ts`: exports `buildP3(design, { knight: 'red' | 'blue' | 'both' })` returning the tables, files and check results; when run directly (`process.argv[1] === fileURLToPath(import.meta.url)`) it empties `pieces/p3/print/`, writes files, prints tables and exits 1 on any failed check. Flags: `--knight red|blue|both` (default both) and `--design <path>` (default `designs/p3.json`). `package.json` gains `"p3": "node scripts/p3.ts"`.

## Slices

### S1 Line and link checks

- **Morgan tries:** nothing to print; the PR shows the test output with the hand values.
- **Checks that fail now:** J1, `tests/linkage.test.ts`.
- **Files:** `camwright/core/linkage.ts`: the two checks. `camwright/core/index.ts`: export. `designs/p3.json`: the 14 cams, cam parameters and rocker. `camwright/tests/linkage.test.ts`: hand values, plus the 14 cams run through `leverMotion` and `lineJoint` (real samples, VER-11). `CHARTER.md`: the charter change above. `docs/traceability.md`: FR-017 and FR-018 rows, verified by `tests/linkage.test.ts`. `docs/decisions/D-05-p3-drive.md`: pull lines versus rigid rods versus fewer joints, the tradeoffs in this spec, Status Accepted with the approval date.
- **Waits on:** Morgan's approval of this spec.

### S2 Red test knight

- **Morgan tries:** prints the red rig from `pieces/p3/print/`, fits the lines and bands, turns the shaft and logs the swings (J3).
- **Checks that fail now:** J2, `tests/p3.test.ts`.
- **Files:** `designs/p3.json`, `camwright/scripts/p3.ts`, `camwright/package.json`, `pieces/p3/print/` outputs, `pieces/p3/README.md` (print settings, assembly, line threading, bands, adjusters).
- **Waits on:** S1, and the dragon measured (Morgan: print after the dragon is measured). The S2 build can start before the dragon is measured; only the print waits.

### S3 Blue knight, full frame and 1:3 gear

- **Morgan tries:** prints the whole duel and turns the crank 3 times for one scene.
- **Checks that fail now:** J4.
- **Files:** `designs/p3.json` (cam changes from J3 or the moments page, and the blue bars), `camwright/scripts/p3.ts` (both knights, full frame split to fit the 256 mm bed, gear pair, crank), `pieces/p3/`.
- **Waits on:** J3 logged.

## Verification

- Every push: `cd projects/02-automata/camwright && npm ci && npm run check`, and `node .claude/master/sync.mjs --check` from the repo root.
- End to end: `npm run p3` exits 0. J3 and the full duel are bench checks Morgan runs and logs with photos.

## Open questions

- Motion tuning: the moments page and the earlier card (rate each moment, reference clip, tune on print, more cams) are unanswered. S2 builds the cam table above unless Morgan answers first.
