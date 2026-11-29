# P1 dragon: a printed three-motion automaton and a lever check

- **Status:** Approved by Morgan 2026-11-29 ("Approved, start building" on https://claude.ai/artifact/S1rXMBtEcrm2cdfdUVwgKf)
- **Planned in:** M1 questions form https://claude.ai/artifact/7bAgPrXwkA4M8AJa4XYQwA, concepts form https://claude.ai/artifact/2HyuznkVrh1T6oyc6K1eKs, plan confirmed on a decision card (all 2026-11-29). **Decisions:** D-01, D-03; the charter change below was approved with this spec and applied to CHARTER.md in S1.

## Problem

Morgan (2026-11-29): "I want to make a more complicated automata for the prototype. I want at least a few types of motion maybe like flapping wings or something like that." On the concepts form Morgan chose concept 1 (one creature, three moving parts), a dragon, 3 motions, "Replace P1 with it", "Skip it and go straight to the new piece" (the sun P1) and "Add lever checks to the tool".

P1 today is one cam lifting a sun. It shows one motion. camwright cannot say how far a lever swings when a cam rod pushes it, so wings, head and tail would be sized by guesswork.

## Goals

- A printed dragon on one hand-cranked shaft. The wings flap 2 times per turn, the head nods 2 times per turn with pauses, and the tail lifts once per turn. It uses three motion laws: simple harmonic, 3-4-5 polynomial and cycloidal.
- Every cam passes the 30° pressure-angle check (AUT-FR-011) with no undercut (AUT-FR-012). Every lever passes the new 30° contact-angle check (AUT-FR-016). Both are enforced: `npm run p1` exits non-zero if any check fails.
- Every lever is pushed on its heavy side, so gravity returns it and its rod onto the cam.
- Measured on the print (AUT-FR-033): rod lift within ±0.5 mm of design (objective O-2), and lever swing within ±3° of design, read from the paper protractor in the template (assumption: ±3° is the tolerance).
- Every part prints flat in PLA without supports on the Bambu Lab X1 Carbon (256 x 256 mm bed).

## Non-goals

- Lever design or display in the browser tool. That waits for the M2 screen decision.
- Oscillating-follower cams, linkage synthesis, force or strength analysis (charter section 3).
- The sun P1. It is not printed, and S2 replaces its files.
- The wooden dragon. It moves to M3 under the proposed charter change.

## Charter change (approved by Morgan with this spec on 2026-11-29; applied in S1)

- **Section 3, in scope, add:** "Swing and contact-angle check of a pivoted lever pushed by a translating follower." Linkage synthesis stays out of scope.
- **New AUT-FR-016:** "The tool **shall** compute, for a pivoted lever with a flat face pushed by the round top end of a translating follower, the lever angle and the contact angle over the full revolution, and flag any contact angle above a configurable limit, with a default of 30°."
- **AUT-FR-030 (P1) becomes:** "A dragon on one shaft with three cams, with wings that flap, a head that nods and a tail that lifts, using at least 2 motion laws. A printed prototype **shall** be built from exported STL files. A wooden version **shall** be cut from the printed template at M3."
- **M1 acceptance becomes:** STL export (FR-026, FR-027). Lever check (FR-016). P1 dragon printed and assembled, with rod lifts and lever swings measured and logged. D-03 recorded. The template (FR-023) stays verified in software; its hand-cut use moves to M3.
- **M3 adds:** the wooden P1 dragon, cut from the template.
- **Cost of this change:** the hand-cut template check waits until M3. Morgan has been told.

## Journeys and checks

### J1 Lever check (S1)

- **Given** a cam profile, the shaft height and a lever
- **When** `leverMotion(profile, shaftZ, lever)` runs
- **Then** it returns the lever angle at every profile sample, the swing, the largest contact angle and the samples over the limit.
- **Check:** `tests/lever.test.ts`, which must fail before S1. It covers these hand values:
  - With `faceOffset + topRadius = 0`: the rod top centre at the pivot height gives 0°, and 10 mm above the pivot with a = 10 mm gives 45°.
  - With k = 7 mm: the rod top centre 7 mm below the pivot gives 0°.
  - A limit of 20° flags a 22° sample, and the default limit is 30°.
  - `centredRodLength` makes the largest and smallest lever angles equal and opposite, within 0.01°.

### J2 Dragon files (S2)

- **Given** the new `designs/p1.json`
- **When** `npm run p1` runs
- **Then** it does all of the following:
  - empties `pieces/p1/print/` and `pieces/p1/template/`, then writes the parts list below as watertight STLs;
  - prints a cam table and a lever table;
  - exits with code 1 if any cam or lever check fails;
  - writes an assembly drawing at shaft angles 0°, 60° and 120°.
- **Check:** `tests/p1.test.ts` (rewritten), which must fail before S2. It asserts all of the following:
  - at every 5° of shaft angle, at least 3 mm between each cam and both guides, between each rod's lowest end and the lower guide's underside, and between the wing rod's T-cap and the body notch, brackets and knuckles;
  - every lever's contact point stays on its face with at least 1 mm to spare (`contactMm`);
  - the turning sense in Design;
  - a 256 mm bed fit, watertight parts, and every cam and lever check passing.

### J3 Independent check (S2)

- **When** `python3 projects/02-automata/checks/m1_check.py` runs (rewritten in S2; fails now because `cam-head.stl` does not exist)
- **Then** it does two things:
  - recomputes the three cam outlines from the charter formulas and matches each STL within 0.001 mm;
  - recomputes the lever angles from the formula in Design and matches the lever table that `npm run p1` writes to `pieces/p1/levers.json`, within 0.01°.

## Decisions

- Concept 1, a dragon with three motions (concepts form, 2026-11-29).
- Pin tip of 3 mm radius on every rod's cam end (D-03). Every rod's top end is also round, with a 3 mm radius.
- Each rod pushes its lever on the heavy side of the pivot, so gravity is the return for lever and rod (critic finding, 2026-11-29).
- Lever model as in Design: a flat lever face, offset from the pivot, touched by a round rod end. The contact angle equals the lever angle.
- Cams are keyed to one D-shaft at phases 0° (wings), 45° (head) and 90° (tail). The phases are an assumption chosen for visual variety.

## Alternatives rejected

- **Concept 2 (scene) and concept 3 (flying bird):** Morgan chose concept 1.
- **Make the dragon P2 and keep P1 as the sun** (recommended on the form; the critic recommended it again): Morgan chose "Replace P1 with it". It would fail Morgan's ask for a complex prototype now.
- **Print the sun P1 first:** Morgan chose to skip it. The staged assembly in Design (tail first) is the mitigation.
- **Lever sizing in a script instead of `core/`:** Morgan chose "Add lever checks to the tool".
- **Wing tongues inboard of the hinge** (first draft): rejected, because gravity on the wing would lift the tongue off the rod and nothing would return it.

## Risks

- Friction in three guides and five pivots stalls the crank. Mitigations:
  - the largest pressure angle is 24.2° and the largest contact angle 20.6°;
  - the coupon sets the clearances first;
  - each lever's weight presses its rod onto its cam.
  - The return force is not calculated (force analysis is out of scope, charter section 3). Gravity return is an assumption, tested at assembly stage 2 (rod alone) and stage 3 (tail lever on its rod).
  - Each rod's top sits about 28 mm above the upper guide, and the guides are 26 mm apart, so a side load at the top is roughly doubled at the guides (estimate, not measured). The contact angles stay at or under 20.6° to keep that load small.
  - Fallback if a stage stalls: every lever and the base get one Ø3 mm hook hole now, so a small rubber band can be added without reprinting. Rubber bands are not part of the default build.
- The rods are light, about 3 g by estimate (not measured), and may not fall in the guides. Mitigations: the lever weight on top, and the staged assembly shows this before the full build.
- The 146 mm printed D-shaft could flex. It prints lying on its flat, so layer lines run along it. Fallback: a 6 mm steel D-shaft, which needs ordering.

## Design

Assembly coordinates (mm):
- base top at z = 0;
- shaft along y at z = 45;
- cams centred on x = 0, at y = −40 (head), 0 (wings) and +40 (tail);
- the crank on the +y end. Plate thickness is 6 mm unless stated.
- **Turning sense:** seen from the crank end (+y looking toward −y), the crank turns anticlockwise and the shaft angle increases. Each cam plate is mounted with its +z face (the face its STL was modelled on) toward the crank, so the cam angle θ increases with the shaft angle, matching `camFramePoint` (polar angle 90° − θ). S2's `tests/p1.test.ts` asserts this on the placed meshes: at shaft angle 45° the head rod sits on the head cam's θ = 0 point, and at 90° the tail rod sits on the tail cam's θ = 0 point. J3 cannot catch a mirror, so this test is the guard.

**Lever model (core/lever.ts):**
- Inputs:
  - pivot P, at a horizontal distance a from the rod axis, on the lever's heavy side;
  - the lever's flat face, a distance `faceOffset` (e) below P;
  - the rod's round top end, radius `topRadius` (r), centre C;
  - w = C.z − P.z, and k = e + r.
- Lever angle φ solves w·cos φ − a·sin φ = −k. Take φ = acos(−k / √(a² + w²)) − atan2(a, w), in degrees, positive when the heavy end rises.
- Contact angle = |φ|.
- C.z = shaftZ + pitchRadius(θ) + rodLength, where rodLength runs from the cam-end tip centre to the top-end centre.

**Signatures:**

```ts
export const DEFAULT_LEVER_CONTACT_LIMIT_DEG = 30;
export interface Lever { a: number; pivotZ: number; faceOffset: number; topRadius: number; rodLength: number; limitDeg?: number }
export interface LeverReport { angleDeg: number[]; minDeg: number; maxDeg: number; swingDeg: number; maxContactDeg: number; overLimitDeg: number[]; contactMm: number[]; ok: boolean }
export function leverMotion(profile: CamProfile, shaftZ: number, lever: Lever): LeverReport
export function centredRodLength(profile: CamProfile, shaftZ: number, lever: Omit<Lever, 'rodLength'>): number // bisection to 0.001 mm
```

"Over the limit" means |φ| > limit, the same as `checkPressureAngle`. `leverMotion` throws a RangeError if a ≤ 0, if √(a² + w²) < k at any sample, or if |φ| > 60° at any sample (the wrong branch of the solution, or a lever drawn on the wrong side). The report also gives `contactMm`: the distance along the face from the point under the pivot to the contact point, at every sample, so S2 can assert that the contact stays on the face.

**The three motions** (camwright, 2026-11-29, tip radius 3 mm, rod length centred):

| Motion | Cam y, phase | Law and timing (per 360°) | Base circle | Lift | Max pressure angle | a | e | Pivot z | Rod length | Lever angle |
|---|---|---|---|---|---|---|---|---|---|---|
| Head nod | −40, 45° | 3-4-5: (rise 40°, dwell 60°, return 40°, dwell 40°) x 2 | 30 | 6 | 24.2° | 10 | 4 | 150 | 61.7 | ±16.7° |
| Wing flap | 0, 0° | Simple harmonic: (rise 90°, return 90°) x 2 | 25 | 8 | 14.1° | 11 | 3 | 168 | 84.6 | ±20.0° |
| Tail lift | +40, 90° | Cycloidal: rise 150°, dwell 30°, return 150°, dwell 30° | 25 | 12 | 15.3° | 16 | 4 | 145 | 58.5 | ±20.6° |

The head cam has concave parts. Their smallest radius is 33.3 mm, larger than the 3 mm tip.

**Parts** (STL name, count, plane, key sizes):

- **Frame**
  - `base` x1: x-y plane, 100 x 140.
  - `upright-x2`: x-z plane, at y = ±(60 to 66).
    - Shaft running hole 6.5 + 2c at z = 45.
    - Slots for the guide tabs.
    - Two tabs into the base.
  - `guide-x2`: x-y plane, x ±15, y ±60 plus 6 mm tabs into the uprights.
    - Lower guide at z 88 to 94, upper at z 114 to 120.
    - Square holes (6 + 2c) at y = −40, 0, +40.
    - The upper guide also has the body leg slots.
- **Shaft line**
  - `shaft`: D-shaft, 146 long, printed on its flat.
  - `cam-head`, `cam-wings`, `cam-tail`: D-bores; outline turned by −phase about the shaft centre. The test: at shaft angle = phase, the rod sits on the cam's θ = 0.
  - `spacer-17-x2` and `spacer-34-x2`: rings Ø12 with a D-bore, printed standing. They fill y −60 to −43, −37 to −3, 3 to 37 and 43 to 60.
  - `crank`, `collar`, `handle`: the existing `crank()`, `collar()` and handle peg in `scripts/p1-parts.ts`, unchanged (crank throw 35 mm, running hole 6.5 mm).
- **Rods**
  - `rod-head` and `rod-tail`: 6 x 6 bars with both ends rounded (r = 3) in the y-z plane.
  - `rod-wings`: a bar in the x-z plane with a T-cap 40 wide on top. The cap ends are rounded (r = 3) with centres at x = ±17, so a = 11 from each wing hinge at x = ±6.
- **Body**
  - `body-side-x2`: dragon silhouette in the y-z plane at x = ±(3.5 to 9.5), so the gap between the sides is 7.0 mm (0.5 mm each side of a 6 mm rod or lever). Starting outline, (y, z) in mm: (−34, 140), (−30, 132), (−24, 128), (−24, 120), (−16, 120), (−16, 128), (16, 128), (16, 120), (24, 120), (24, 128), (30, 132), (34, 140), (34, 152), (26, 160), (10, 162), (−10, 162), (−26, 158), (−34, 152). The two feet (y ±16 to ±24) end in tabs into the upper guide.
    - A notch in the top edge, y −4.5 to +4.5, down to z 151, lets the wing rod's T-cap pass. The cap's lowest bottom is z 154.6 and its highest top z 168.6 (C.z 157.6 to 165.6, camwright 2026-11-29), so the notch leaves 3.6 mm.
    - Blind pivot holes Ø2.0 + 2c, 4 mm deep from the inner face, at (y −30, z 150) and (y +24, z 145). A pin cut to 7.0 + 2 x 4 − 1 = 14 mm long is trapped between the sides.
  - `body-spacer-x2`: 7.0 x 10 x 10 blocks at y = ±20, z 125 to 135.
- **Levers**
  - `head`: lever plate in the gap, pivot at (y −30, z 150). Starting outline (y, z): (−26, 146), (−45, 146), (−55, 150), (−66, 152), (−74, 156), (−74, 160), (−64, 164), (−70, 168), (−60, 172), (−50, 172), (−44, 166), (−36, 160), (−28, 158), (−25, 153). The underside z 146 is the face (e = 4); the rod at y −40 touches it at a = 10, and the face runs from y −26 to −45.
  - `tail`: lever plate in the gap, pivot at (y +24, z 145), extending back. Starting outline (y, z): (20, 141), (60, 141), (78, 145), (90, 152), (100, 148), (98, 160), (88, 158), (74, 151), (54, 150), (32, 152), (20, 148). The underside z 141 is the face (e = 4); the rod at y +40 touches it at a = 16, and the face runs from y 20 to 60.
  - The outlines are starting shapes, drawn in the mock-up. S2 may change them only outside the faces and the pivot holes, and the J2 clearance test then applies to the shapes it ships.
- **Wings**
  - `wing-x2`: 4 mm plates in the x-y plane. Starting outline (x, y) for the +x wing, mirrored for −x: (6, −20), (30, −26), (55, −22), (78, −6), (70, 4), (58, 0), (52, 14), (40, 8), (30, 22), (18, 14), (6, 20). The span is 72 mm from the hinge.
  - `wing-knuckle-x4`: x-z profile blocks, 4 mm along y, at y ±(9.5 to 13.5), with a Ø2.0 + 2c hole along y at (x ±6, z 168). Each wing is glued to its two knuckles.
  - `hinge-bracket-x4`: x-z blocks, 4 mm along y, at y ±(5 to 9), glued on the body top at x = ±6, with running holes for the pins at z 168. They stand clear of the T-cap (y ±3) by 2 mm.
  - The wing underside is e = 3 below the pin. The T-cap ends push it at a = 11, outboard of the hinge.
- **Pins:** 1.75 mm PLA filament, cut to length, running in Ø2.0 + 2c holes. Lever pins are glued into the lever with a drop of cyanoacrylate and trapped in the blind body holes. Wing pins are glued into the knuckles; the knuckles sit outboard of the brackets, so the pin cannot walk out along y. The running fit is an assumption; the coupon tests it.
- **Coupon:** the existing rows, plus four pin holes at Ø1.9, 2.0, 2.1 and 2.2 mm, and a 7.0 mm gap slot.

**Assembly order (staged):**
1. Print the coupon.
2. Build the frame with the shaft, the tail cam and the tail rod, and check that the rod falls and lifts.
3. Add the body and the tail lever.
4. Add the head.
5. Add the wings.

**Code:**
- `core/lever.ts` (new, pure) and its export in `core/index.ts`.
- `core/plate.ts`: a `phaseDeg` option on `camPlate`.
- `scripts/p1-parts.ts` and `scripts/p1.ts`: the dragon parts replace the sun parts.
- `designs/p1.json` is replaced with this schema: `{ name, tipRadius, shaftZ, plate: { thickness, keying, printClearance }, cams: [{ name, y, phaseDeg, baseRadius, diagram, lever: { a, pivotZ, faceOffset, topRadius } }] }`.
- `core/stl.ts` and `core/template.ts` are reused unchanged.

## Changes made in S2

Ten build fixes to sizes and part names, none to a face, pivot, motion or the lever table: `docs/log/2026-11-29-p1-dragon-parts.md`, section "Changes from the spec's design numbers".

## Slices

### S1 Lever check (AUT-FR-016)

- **Morgan tries:** nothing on the phone. The PR shows `tests/lever.test.ts` passing, and the hand values are in the PR description.
- **Checks that fail now:** J1.
- **Files:**
  - `core/lever.ts`, plus its export in `core/index.ts`.
  - `tests/lever.test.ts`.
  - `docs/traceability.md`: the FR-016 row.
  - `CHARTER.md`: the approved change, applied verbatim.
- **Waits on:** Morgan's approval of the charter change and this spec.

### S2 Dragon parts and files

- **Morgan tries:** opens the assembly picture and the STL list, prints the coupon, then follows the staged assembly.
- **Checks that fail now:** J2, J3.
- **Files:**
  - `core/plate.ts` (`phaseDeg`) and its test in `tests/export.test.ts`.
  - `designs/p1.json`.
  - `scripts/p1-parts.ts`, `scripts/p1.ts`.
  - `tests/p1.test.ts`.
  - `checks/m1_check.py`.
  - `pieces/p1/` regenerated, with the README rewritten.
  - `docs/traceability.md`: the FR-030 row.
  - `docs/log/` entry.
- **Waits on:** S1, and Morgan's approval of the mock-up.

## Verification

- Every push: `cd projects/02-automata/camwright && npm ci && npm run check`, and `node .claude/master/sync.mjs --check` (the master drift check, AGENTS.md).
- Once for the milestone: `python3 projects/02-automata/checks/m1_check.py`.
- End to end: Morgan prints and assembles, and the measured rod lifts and lever swings are logged per AUT-FR-033.

## Open questions

- Lever swing tolerance on the print: ±3° (assumption).
- The phases 0°, 45° and 90° are an assumption; the mock-up shows them.
