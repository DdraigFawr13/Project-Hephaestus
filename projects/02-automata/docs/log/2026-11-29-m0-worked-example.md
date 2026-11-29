# 2026-11-29 M0 mathematics core and worked example

**Answer:** the worked example passes both checks. Maximum pressure angle is 21.22° with a knife edge and 20.09° with a 3 mm pin, under the 30° limit. Minimum convex radius of curvature is 38.86 mm (knife edge) and 41.50 mm on the pitch curve, 38.50 mm on the cam surface (3 mm pin). No undercut, no concave regions, no velocity or acceleration jumps.

## Inputs

- Design file: `designs/m0-worked-example.json` (charter section 12, task 4).
- Base circle radius 40 mm (smallest radius of the cam surface). Lift 20 mm.
- Cycloidal rise over 120°, dwell 60°, cycloidal return over 120°, dwell 60°. Step 0.5°.
- **Assumption:** the charter gives no tip radius. Reported for 0 mm (knife edge, pitch curve = cam surface) and 3 mm (6 mm dowel pin, the charter's dowel size). D-03 sets the default tip.

## Results (`npm run example`, 2026-11-29)

| Tip radius | Max pressure angle | Where | Min convex pitch radius | Min convex cam-surface radius |
|---|---|---|---|---|
| 0 mm | 21.223° | 55° rise, 245° return | 38.857 mm at 85° | 38.857 mm |
| 3 mm | 20.086° | 55.5° rise, 244.5° return | 41.505 mm at 85° | 38.505 mm |

- Independent check: a separate Python script on a 0.001° grid gave 21.223° and 38.857 mm (0 mm tip), 20.086° and 41.504 mm (3 mm tip). Difference 0.001 mm, within O-1's 0.01 mm.
- Exports: `designs/m0-worked-example-tip0mm.svg`, `designs/m0-worked-example-tip3mm.svg` (outline, base circle, centre cross and zero mark at 1:1 mm; bore, key and label are AUT-FR-021 in M2).

## Tests

- `npm run check`: typecheck clean, 22 of 22 tests pass, test run about 0.2 s.
- Planted bugs, each caught then reverted: wrong cycloid sign (3 failures), SHM acceleration law (5), curvature sign (2), outward tip offset (1), undercut comparison (1), continuity law attribution (1).

## Notes

- These checks are kinematic design aids, not a strength or safety analysis (AUT-SR-005).
- Not done in M0: flat-faced follower (waits on D-03); smallest-base-circle suggestion (AUT-FR-014, M2).
