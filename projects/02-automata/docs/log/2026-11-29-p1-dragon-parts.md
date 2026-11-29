# 2026-11-29 P1 dragon S2: parts, STL files and checks

**Answer:** `npm run p1` now writes the dragon: 24 part STLs plus the fit coupon and peg, all watertight, a lever table (`pieces/p1/levers.json`), a 3-page template and an assembly drawing at 0°, 60° and 120°. Every cam and lever check passes. The J2 test file passes 9 of 9 and the independent Python check passes 32 of 32. Printing, assembly and measuring are Morgan's next steps; they close AUT-FR-030 and AUT-FR-033 for M1.

## Inputs

- Spec: `docs/specs/p1-dragon.md`, approved by Morgan 2026-11-29. Slice S2 (J2, J3).
- Design: `designs/p1.json`, the spec's schema and table: head 3-4-5 (phase 45°), wings simple harmonic (phase 0°), tail cycloidal (phase 90°), tip 3 mm, shaft at z 45 mm.
- Print: PLA, Bambu Lab X1 Carbon (256 x 256 mm bed), flat with no supports, 1.75 mm filament pins, printed D-shaft (Morgan, 2026-11-29).

## Results (`npm run p1`)

- Cams: max pressure angle head 24.17°, wings 14.14°, tail 15.28° (limit 30°); min convex pitch radius 13.95, 24.92 and 28.00 mm; no undercut.
- Levers: rod lengths 61.692, 84.616 and 58.524 mm; angles ±16.70°, ±19.98°, ±20.56° (limit 30°); contacts stay 2.5 mm or more inside each face.
- 26 STL files, all watertight by edge pairing. Longest part: the shaft, 146 mm. Solid volume of all parts, counts included: 328.3 cm³.

## Changes from the spec's design numbers (made in S2)

Each was found while building and fixes a collision or a wrong shape. None changes a face, a pivot, a motion or the lever table.

1. **Head and tail rods:** the cam end rounds across the rod (in the cam's plane, x-z) and the top end along it (y-z). The spec rounded both in y-z, which would have made the cam end a 6 mm flat face on a cam designed for a pin tip. New mesh `roundEndRod` in `scripts/p1-mesh.ts`.
2. **T-cap bar** is 3 mm tall with its top at the end-circle centres, so only the round ends touch the wings. A 6 mm bar cuts 1.6 mm into the tilted wing face (test "only the T-cap's round ends touch").
3. **Notch** widened from y ±4.5 to ±6 mm; **brackets** moved from y ±(5 to 9) to ±(6 to 10); **knuckles** from ±(9.5 to 13.5) to ±(10.5 to 14.5). The spec's numbers gave the T-cap 1.5 mm to the notch walls and 2 mm to the brackets, below J2's 3 mm.
4. **Wing pins:** four 8.5 mm pins, one per knuckle and bracket, instead of two long pins. A long pin crosses over the T-cap with 1.5 mm to spare.
5. **Wing inner edge** at x 13 mm (7 mm out from the hinge) instead of x 6. At x 6 the hinge pin runs through the wing plate, and the wing came within 1.6 mm of the body top. Contact stays 2.5 mm inside the face. A 1 mm V-notch marks the middle of the inner edge for gluing the knuckles.
6. **Body sides:** `body-side-right` and `body-side-left`, mirror images, instead of `body-side-x2`, so both blind pivot holes face inward. New mesh `extrudeBlind`.
7. **Guides:** `guide-lower` and `guide-upper`, since only the upper one has the body-foot slots.
8. **Uprights** stop at z 120 mm (the upper guide's top) with open slots for its tabs. At 126 mm the tail lever passed 1.2 mm above them.
9. **Outer spacers** are 16.5 mm, not 17, for 1 mm of end play; named `spacer-short` and `spacer-long`.
10. **Template** kept: angle dial, the new lever protractor (for the ±3° swing check) and the flat 6 mm parts for M3.

## Code

- `core/plate.ts`: `phaseDeg` option (outline and marks turned by −phase, bore unchanged). Test in `tests/export.test.ts`, seen failing first.
- `core/triangulate.ts`: bug fix. A hole bridge could run along the hole's own edge when two square holes sit on one vertical (the rod guides), and ear clipping then failed. Regression test in `tests/export.test.ts`, seen failing first.
- `scripts/p1-parts.ts` (parts, placement, protractor), `scripts/p1-mesh.ts` (blind holes, round-end rod), `scripts/p1-drawing.ts` (assembly drawing), `scripts/p1.ts` (outputs; exits 1 on any failed check).

## Tests

- `npm run check`: typecheck clean, 53 of 53 tests pass, test run 0.69 s (was 0.4 s). `tests/p1.test.ts` rewritten for J2: cams vs guides and base, rod ends vs the lower guide, T-cap vs notch, brackets, knuckles and pins, contact on the face, cap bar under the wing face, levers and wings vs frame, body and other rods (2 mm, added in S2), turning sense on the placed cam meshes, bed fit and watertight.
- Planted bugs, each caught then reverted: mirrored cam outline, phase turned the wrong way (turning-sense test); notch floor 2 mm higher, the spec's notch width, the spec's bracket position (T-cap test); full-height cap bar (cap test, after the test was changed to sample along edges, not only corners); 126 mm uprights (frame test); a 3 mm shorter head face (contact test); lower guide 4 mm lower (guide tests).
- `test-traps.mjs` reported 0 test files scanned from both the repo root and `camwright/`, so it gave no signal.

## Independent check (`python3 checks/m1_check.py`, not in CI per D-01)

- 32 of 32 pass, in 0.6 s. For each cam: pressure angle on a 0.01° grid within 0.05° of the spec table; STL closed and 6.000 mm thick; every computed profile point within 0.0001 mm of an STL vertex; outline radii and D-bore as designed. Lever angles from the spec formula match `levers.json` within 0.0002° (72 rows each). Template: 3 Letter pages, each scale bar 49.9999 mm.
- Planted bug: the phase turned the wrong way made the head and tail outlines miss by 6.0 and 12.0 mm (30 of 32). Reverted.
