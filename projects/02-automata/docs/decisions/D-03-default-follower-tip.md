# D-03: Default follower tip

- **Status:** Accepted (2026-11-29, Morgan, M1 questions form: https://claude.ai/artifact/7bAgPrXwkA4M8AJa4XYQwA)
- **Due:** M1
- **Date decided:** 2026-11-29

## Context

From CHARTER.md section 7. Depends on what builds reliably in printed prototypes and in wood. The M0 library supports round tips (pin, roller, knife edge at 0 mm); flat-face synthesis is not built.

## Options

- (a) **Pin tip:** the follower bar's bottom end is rounded to a 3 mm radius in the cam's plane. No extra parts.
- (b) **Roller:** a wheel on an axle at the bar's end.
- (c) **Flat face:** a flat foot square to the follower's travel.

## Tradeoffs

| | Pin (a) | Roller (b) | Flat face (c) |
|---|---|---|---|
| Parts | 0 extra | 2 extra (wheel, axle) | 0 extra |
| Printed | Prints flat with the bar, no supports | Small wheel and axle; printed axles wobble (not measured) | Prints flat |
| Wood | Same outline cut from 6 mm plywood | Needs a turned or bought wheel | Same outline |
| Friction | Sliding contact, highest of the three (not measured) | Rolling, lowest | Sliding |
| Software | Supported now (round tip, radius 3 mm) | Supported now (round tip) | Needs new synthesis; cam must have no concave parts |
| P1 cam checks | Max pressure angle 20.086°, min cam-surface radius 38.505 mm (M0 log) | Same maths for the same radius | Pressure angle 0° for an in-line flat face; other checks not built |

## Recommendation

(a) Pin tip, radius 3 mm. It builds the same way in plastic and in wood with no extra parts, the library supports it, and the P1 cam passes both checks with it. A roller can be added later without changing the cam maths, since the library treats any round tip by its radius. Revisit if the printed P1 binds or wears at the tip.

## Decision

(a) Pin tip, radius 3 mm, is the default follower tip. Applied in `designs/p1.json` (`tipRadius: 3`). Revisit if the printed P1 binds or wears at the tip.
