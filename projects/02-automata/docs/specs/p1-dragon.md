# P1 dragon: a printed three-motion automaton and a lever check

- **Status:** Draft
- **Planned in:** M1 questions form https://claude.ai/artifact/7bAgPrXwkA4M8AJa4XYQwA and concepts form https://claude.ai/artifact/2HyuznkVrh1T6oyc6K1eKs (answers 2026-11-29). **Decisions:** D-01, D-03; proposed charter change below.

## Problem

Morgan (2026-11-29): "I want to make a more complicated automata for the prototype. I want at least a few types of motion maybe like flapping wings or something like that." On the concepts form Morgan chose concept 1 (one creature, three moving parts), a dragon, three motions, "Replace P1 with it", "Skip it and go straight to the new piece" (the sun P1), and "Add lever checks to the tool".

Today P1 is a single cam lifting a sun. It shows one motion, and camwright cannot say how far a lever swings when a cam rod pushes it, so the wings, head and tail would be sized by guesswork.

## Goals

- A printed dragon on one hand-cranked shaft: wings flap 2 times per turn, head nods 2 times per turn with pauses, tail lifts once per turn. Three motion laws: simple harmonic, 3-4-5 polynomial, cycloidal.
- Every cam passes the 30° pressure-angle check and has no undercut. Measured on the print: rod lift within ±0.5 mm of designed (O-2) and lever swing within ±3° of designed (assumption: ±3° is the tolerance; to confirm).
- camwright computes a lever's swing and contact angle from a rod's lift, and flags a contact angle above a limit (default 30°).
- Every part prints flat on the Bambu Lab X1 Carbon (256 x 256 mm bed) in PLA without supports.

## Non-goals

- Lever design in the browser tool UI (M2 shows the check, the screen is decided then).
- Oscillating followers, linkage synthesis, force or strength analysis (charter section 3 stays out of scope).
- The sun P1: not printed. Its files stay in `pieces/p1/` until S2 replaces them.
- The wooden dragon: moves to M3 with P2 (proposed charter change).

## Proposed charter change (needs Morgan's explicit approval; CHARTER.md is not edited until then)

- Section 3, out of scope: "Linkage, crank-slider, and Geneva mechanism synthesis" stays. Add in scope: "Swing and contact-angle check of a pivoted lever pushed by a translating follower."
- New **AUT-FR-016:** The tool **shall** compute, for a pivoted lever pushed by a translating follower at a horizontal distance from the pivot, the lever angle over the full revolution and the contact angle between rod and lever, and flag any contact angle above a configurable limit, with a default of 30°.
- **AUT-FR-030 (P1)** becomes: "A dragon on one shaft with three cams: wings that flap, a head that nods and a tail that lifts, using at least 2 motion laws. A printed prototype **shall** be built from exported STL files; a wooden version **shall** be cut from the printed template at M3."
- **M1** acceptance: STL export (FR-026, FR-027); lever check (FR-016); P1 dragon printed, assembled, rod lifts and lever swings measured and logged; D-03 recorded. The template (FR-023) stays verified in software; its hand-cut use moves to M3.
- **M3** adds: wooden P1 dragon cut from the template.

## Journeys and checks

### J1 Lever check

- **Given** a diagram, a cam and a lever (pivot height above the rod's lowest contact point, horizontal distance a from rod axis to pivot)
- **When** `leverMotion(...)` runs
- **Then** it returns the lever angle and contact angle at each sample, the swing, and flags samples above the limit. **Check:** `tests/lever.test.ts`: hand values (rod at the pivot height gives 0°; lift equal to a gives 45°; a 10 mm lift centred on the pivot with a = 12 mm gives ±22.62°), limit flagging, default 30°.

### J2 Dragon files

- **Given** `designs/p1-dragon.json`
- **When** `npm run p1` runs
- **Then** it writes watertight STLs for every part, the three cam checks pass, the three lever checks pass, and an assembly drawing at 0°, 90° and 180°. **Check:** `tests/p1.test.ts` (clearances, bed fit, watertight) and the script's output.

### J3 Independent check

- **When** `python3 projects/02-automata/checks/m1_check.py` runs
- **Then** it recomputes the three cams and the lever angles from the formulas and matches the STL outlines within 0.001 mm and the lever swings within 0.01°.

## Decisions

- Concept 1, a dragon, three motions (concepts form, 2026-11-29).
- Pin tip, 3 mm radius, on every rod (D-03).
- Lever model: the rod tip pushes a flat face on the lever; contact angle equals the lever angle from horizontal (assumption to confirm in review).

## Alternatives rejected

- **Concept 2 (scene)** and **concept 3 (flying bird)**: Morgan chose concept 1.
- **Keep the sun P1 as a first print**: Morgan chose to skip it. Risk: the frame, fit and measuring method are first tested on a bigger build.
- **Size levers by hand without a tool check**: Morgan chose the tool check.

## Risks

- Friction in three guides and three pivots stalls the crank → pressure angles all ≤ 24°; 0.2 mm clearances set from the coupon; filament pins in 2.0 mm holes.
- Gravity return: the wings and tail must be heavy enough to fall back onto their rods (not measured) → measure on the print; add a rubber band if needed (assumption).
- Wing tongues are 3 mm plates and may flex → 3 mm thickness is an assumption; check on the print.

## Design

Assembly coordinates (mm): base top z = 0, shaft along y at z = 66, cams centred at x = 0.

| Motion | Cam y | Law and timing | Base circle | Lift | Max pressure angle | Lever arm a | Swing |
|---|---|---|---|---|---|---|---|
| Head nod | −40 | 3-4-5: rise 40°, dwell 60°, return 40°, dwell 40°, twice | 30 mm | 6 mm | 24.2° | 10 mm | 33.4° |
| Wing flap | 0 | Simple harmonic: rise 90°, return 90°, twice | 25 mm | 10 mm | 17.0° | 12 mm | 45.2° |
| Tail lift | +40 | Cycloidal: rise 150°, dwell 30°, return 150°, dwell 30° | 25 mm | 12 mm | 15.3° | 15 mm | 43.6° |

Values from camwright on 2026-11-29 (tip radius 3 mm); the head cam has concave parts with a smallest radius of 33.3 mm, larger than the 3 mm tip. Swings assume the pivot is level with the rod's mid-lift contact point.

- **Frame:** base 100 x 140 mm; two end uprights at y = ±56 with the shaft running holes; two guide plates spanning the uprights, each with three square follower holes at y = −40, 0, +40; three P1-style follower bars with pin tips.
- **Body:** two 6 mm side plates (dragon silhouette in the y-z plane) at x = ±(3.2 to 9.2), joined by spacer blocks, legs tabbed into the upper guide plate. The rods and levers run in the 6.4 mm gap between them.
- **Head and tail:** 6 mm lever plates in the gap, on 1.75 mm filament pins through 2.0 mm holes in both side plates.
- **Wings:** 3 mm plates hinged on y-axis pins on brackets at the body's top edges; each wing has a root tongue reaching over the gap. The wing rod has a T-cap that lifts both tongues.
- **Code:** `core/lever.ts` (new, pure), `scripts/p1-parts.ts` (replace sun parts with dragon parts), `scripts/p1.ts`, `designs/p1-dragon.json`. Reuse `core/stl.ts`, `core/plate.ts`, `core/template.ts` unchanged.

## Slices

### S1 Lever check (AUT-FR-016)

- **Morgan tries:** reads the lever table that `npm run p1` prints for the three dragon levers.
- **Checks that fail now:** J1.
- **Files:** `core/lever.ts`: lever angle, contact angle, swing, flags. `core/index.ts`: export. `tests/lever.test.ts`. `docs/traceability.md`: FR-016 row (after the charter change).
- **Waits on:** Morgan's approval of the charter change.

### S2 Dragon parts and files

- **Morgan tries:** opens the assembly drawing and the STL files on the phone; prints them.
- **Checks that fail now:** J2, J3.
- **Files:** `designs/p1-dragon.json`; `scripts/p1-parts.ts` and `scripts/p1.ts` (dragon parts replace the sun parts); `tests/p1.test.ts`; `checks/m1_check.py`; `pieces/p1/` regenerated and README rewritten.
- **Waits on:** S1, and Morgan's approval of the mock-up.

## Verification

- Every push: `cd projects/02-automata/camwright && npm ci && npm run check`, and `node .claude/master/sync.mjs --check`.
- End to end: Morgan prints and assembles; measured rod lifts and lever swings logged per AUT-FR-033.

## Open questions

- Wooden dragon at M3 (default) or never?
- Lever swing tolerance on the print: ±3° (assumption).
- Hinge pins: 1.75 mm filament (default) or steel pins?
