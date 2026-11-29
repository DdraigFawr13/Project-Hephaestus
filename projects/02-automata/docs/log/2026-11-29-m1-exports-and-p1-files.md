# 2026-11-29 M1 software: STL export, fit coupon, template, P1 files

**Answer:** camwright now writes watertight STL plates (AUT-FR-026) with a fit clearance (AUT-FR-027, default 0.2 mm per side) and a US Letter PDF template with a 50 mm scale bar (AUT-FR-023). The P1 files are in `pieces/p1/`. The independent Python check passes 15 of 15. Printing, measuring and the wooden build are Morgan's next steps; they close AUT-FR-030 and AUT-FR-033.

## Inputs

- Design: `designs/p1.json`. Same motion as the M0 worked example: base circle 40 mm, cycloidal rise 20 mm over 120°, dwell 60°, cycloidal return over 120°, dwell 60°. Tip radius 3 mm (pin tip, D-03 Accepted 2026-11-29).
- Plate: 6 mm, D-flat bore for a 6 mm shaft with a 0.5 mm flat (assumption), 0.2 mm print clearance per side (charter default, assumption until the coupon is printed). Marks: 3 mm hole at 0°, 1.5 mm hole at 90°, both on a 30 mm radius.
- Morgan's answers on the M1 questions form (https://claude.ai/artifact/7bAgPrXwkA4M8AJa4XYQwA), 2026-11-29: PLA ("PLA or petg work fine"), Bambu Lab X1 Carbon (256 x 256 mm bed), pin tip, printed D-shaft. Figure: "Make it something simple but not just a plain disc that is boring"; made a 10-ray sun with two eye holes and a smile slot.

## Results (`npm run p1`)

- Checks: max pressure angle 20.086° (limit 30°), min convex pitch radius 41.505 mm, no undercut.
- 11 STL files, all watertight by edge pairing; each volume equals shape area x thickness. Cam 3,280 facets, 102.4 x 100.0 x 6.0 mm, 48.15 cm³. Longest part: upright, 176 mm.
- Template: 3 US Letter pages, PDF and one SVG per page. Every part plus a paper angle dial.
- Assembly drawing: `pieces/p1/p1-assembly.svg`.

## Independent check (`python3 checks/m1_check.py`, standard library only, not in CI per D-01)

- Pressure angle 20.0864° and min convex pitch radius 41.5038 mm on a 0.001° grid, against camwright's 20.086° and 41.505 mm on 0.5° (within O-1's 0.01 mm).
- `cam.stl`: closed; 6.000 mm thick; every computed profile point within 0.0001 mm of an STL vertex; outline radii 39.9999 to 60.0001 mm; bore radius 3.2001 mm and flat at 2.7000 mm (designed 3.2 and 2.7).
- STL volume / thickness 8025.80 mm² against an independent area of 8025.75 mm² (fine profile minus exact D-bore and mark circles).
- PDF: all 3 pages US Letter; each scale bar 49.9999 mm.
- Planted bug: a 1% larger tip offset in `core/profile.ts` (0.03 mm) failed 4 of the 14 checks (run before the template grew to 3 pages). Reverted.

## Tests

- `npm run check`: typecheck clean, 37 of 37 tests pass (15 new: `tests/export.test.ts`, `tests/p1.test.ts`); test run about 0.4 s.
- Planted bugs, each caught then reverted: side-wall winding (5 failures), clearance ignored on the round of the D (1), 49 mm scale bar (1), cutting straight-through vertices in triangulation (1), lower guide 4 mm too low (2), PDF cross-reference offset (1), mark angle direction (1).

## Notes

- The STL has no engraved label or zero mark beyond the two holes; engraving belongs to SVG and DXF export in M2 (AUT-FR-021).
- Kerf compensation (AUT-FR-022) is M2; the template is cut on the line.
