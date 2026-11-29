# P1: printed dragon

One crank turns three cams. The wings flap 2 times per turn, the head nods 2 times per turn with pauses, and the tail lifts once per turn (AUT-FR-030). Spec: `docs/specs/p1-dragon.md`. Design: `designs/p1.json`. Regenerate every file here with `cd camwright && npm run p1`.

To model it in CAD or Blender, give an assistant [CAD-PROMPT.md](CAD-PROMPT.md).

![Assembly: side and front views at shaft angles 0°, 60° and 120°](p1-assembly.svg)

## Safety

- Print in a ventilated space and supervise the printer as its manufacturer says. Handle parts only after the bed and nozzle have cooled (AUT-SR-006).
- Cyanoacrylate bonds skin in seconds. Wear gloves and eye protection, and work in a ventilated space.
- Cutting filament for pins: cut away from your hand with flush cutters; the offcuts are sharp.
- The checks in camwright are kinematic design aids, not a strength or safety analysis (AUT-SR-005).

## 1. Print the fit coupon first

Files: `print/fit-coupon.stl` (4 mm plate) and `print/fit-coupon-peg.stl` (15 mm D-shaft).

- Top two rows: four D-holes and four square holes. Dots above each pair show the clearance per side: 1 dot = 0.1 mm, 2 = 0.2 mm, 3 = 0.3 mm, 4 = 0.4 mm. Push the peg into each D-hole. Pick the smallest clearance where the peg goes in by hand and does not wobble. Try a 6 mm rod print or offcut in the square holes the same way.
- Bottom row: four pin holes, 1.9, 2.0, 2.1 and 2.2 mm from left to right, and a 7.0 mm slot. Push 1.75 mm filament into each hole. The pins turn in 2.4 mm holes (2.0 mm plus 0.2 mm per side) and are glued in 2.0 mm holes. Check that a 6 mm plate (a spare coupon edge or the peg) slides in the slot.
- If the D-hole answer is not 2 dots (0.2 mm), change `plate.printClearance` in `designs/p1.json`, run `npm run p1`, and log the result (AUT-FR-027). If filament does not turn freely in the 2.2 mm hole, say so: the running holes need to grow.

## 2. Print the parts

Material: PLA. Printer: Bambu Lab X1 Carbon, 256 x 256 mm bed. Every part lies flat as exported, with no supports. Slicer settings are suggestions, not tested: 0.2 mm layers, 3 walls, 20% infill.

| File | Print | What it is |
|---|---|---|
| `print/base.stl` | 1 | Base, 100 x 140 mm, with a 3 mm hook hole |
| `print/upright-x2.stl` | 2 | Frame ends, 40 x 126 mm |
| `print/guide-lower.stl` | 1 | Lower rod guide, 88 to 94 mm up |
| `print/guide-upper.stl` | 1 | Upper rod guide, 114 to 120 mm up, with 4 slots for the body feet |
| `print/shaft.stl` | 1 | D-shaft, 146 mm, prints lying on its flat |
| `print/cam-head.stl` | 1 | Head cam, phase 45°. Big hole = cam 0°, small hole = cam 90° |
| `print/cam-wings.stl` | 1 | Wing cam, phase 0° |
| `print/cam-tail.stl` | 1 | Tail cam, phase 90° |
| `print/spacer-short-x2.stl` | 2 | Shaft spacers, 16.5 mm, print standing |
| `print/spacer-long-x2.stl` | 2 | Shaft spacers, 34 mm, print standing |
| `print/crank.stl` | 1 | Crank arm |
| `print/collar.stl` | 1 | Stops the shaft sliding out |
| `print/handle.stl` | 1 | Handle peg, 6 x 25 mm, prints standing |
| `print/rod-head.stl` | 1 | Head rod, 67.7 mm. The cam end rounds across the rod, the top end along it |
| `print/rod-tail.stl` | 1 | Tail rod, 64.5 mm, same shape |
| `print/rod-wings.stl` | 1 | Wing rod with the T-cap that lifts both wings |
| `print/body-side-right.stl` | 1 | Body side; the blind pivot holes are on the bed face |
| `print/body-side-left.stl` | 1 | Body side, the mirror image |
| `print/body-spacer-x2.stl` | 2 | 10 x 10 x 7.0 mm blocks that set the gap between the body sides |
| `print/head.stl` | 1 | Head and neck: the nodding lever. The small hole is the eye (and a hook hole) |
| `print/tail.stl` | 1 | Tail: the lifting lever |
| `print/wing-x2.stl` | 2 | Wings, 4 mm |
| `print/wing-knuckle-x4.stl` | 4 | Glued on the wings; hold the hinge pins |
| `print/hinge-bracket-x4.stl` | 4 | Glued on the body top; the hinge pins turn in them |

The longest part is the shaft, 146 mm. The rod tops round in the layer direction; if a top prints rough, sand it smooth.

**Pins, cut from 1.75 mm PLA filament:** 2 at 14 mm (head and tail levers) and 4 at 8.5 mm (wing hinges).

## 3. Assemble in stages

Glue is cyanoacrylate unless stated. Stop at the end of each stage and turn the crank: if something sticks, fix it before adding more.

1. **Coupon.** Done in step 1.
2. **Frame, shaft, cams and rods.**
   - Push the lower guide's tabs through the closed slots in both uprights. Push the upright tabs into the base slots. Drop the upper guide's tabs into the open slots at the upright tops. Check the frame is square, then glue.
   - Each cam goes on with the face that was on top in the printer facing the crank end. From the crank end, slide the shaft through the upright, then thread on, inside the frame: short spacer, tail cam, long spacer, wing cam, long spacer, head cam, short spacer. Push the shaft through the far upright. Fit the collar on the far end and the crank on the near end, both against the uprights, and glue them to the shaft. Glue the handle peg into the crank.
   - Turning sense: stick the angle dial (template page 2) on the crank-end upright behind the crank, 0 at the top. Crank straight up = 0°. Turn the crank anticlockwise as you face it. The wing cam's big hole comes to the top at 0°, the head cam's at 45° and the tail cam's at 90°. If a big hole comes up at another reading, that cam is on back to front: turn it over.
   - Drop each rod in from the top through both guides, round end down: head rod at the far end, wing rod in the middle (cap across the frame), tail rod at the crank end. Turn the crank: each rod must fall back onto its cam under its own weight. If one hangs up, ease its guide holes.
   - Measure the rod lifts now (section 4).
3. **Body and tail.**
   - Glue the two body spacers to the inner face of one body side (the face with the blind holes), centred 20 mm either side of the middle and 125 to 135 mm up when stood on its feet. Push that side's feet into the upper guide slots and glue.
   - Glue a 14 mm pin into the tail lever's small pivot hole, centred so 4 mm sticks out each side. Put one pin end in the body side's tail-end blind hole. Fit the other body side over the pin end and spacers, feet in their slots, without glue for now.
   - Check: the tail rises and falls once per turn and comes back down by its own weight.
4. **Head.** Lift the loose body side off, fit the head lever the same way (pin glued, head end over the head rod), refit the side and now glue it to the spacers and the guide.
5. **Wings.**
   - Glue an 8.5 mm pin into each knuckle so it is flush with one face and sticks out 4.5 mm from the other.
   - Glue two knuckles on the top face of each wing at its straight inner edge: round end hanging past the edge, pin 7 mm in from the edge and pointing toward the body. The small V-notch marks the middle of the inner edge; one knuckle goes 10.5 to 14.5 mm each side of it. The notched back edge of each wing faces the tail.
   - Slide a bracket onto each pin end. Hold the wing in place so the brackets stand on the body top, each bracket's inner face in line with the edge of the notch, and glue the brackets to the body top only. Keep glue off the pins where they turn.
   - Check: both wings rest on the wing rod's round cap ends and flap twice per turn.

Fallback if a stage stalls because a part does not fall back: every lever and the base have a 3 mm hook hole. A small rubber band from a lever's hook hole down to the base hook hole adds return force without reprinting.

## 4. Measure (AUT-FR-033)

**Rod lift (stage 2, rods only).** At each 30° dial reading, measure each rod's top height above the upper guide. Lift = reading minus that rod's lowest reading. Target: within ±0.5 mm (objective O-2).

**Lever angle (after stages 3 to 5).** Print the lever protractor (template page 2) at 100% and check the 50 mm scale bar. Hold its centre hole over the lever's pin, 0 line level, and read the angle of the lever's flat underside (for a wing, its underside). Positive is the head, tail or wing tip up. Target: swing within ±3° of design (assumption).

| Dial | Head lift (mm) | Head angle (°) | Wing rod lift (mm) | Wing angle (°) | Tail lift (mm) | Tail angle (°) |
|---|---|---|---|---|---|---|
| 0° | 0.10 | −16.3 | 0.00 | −20.0 | 3.68 | −9.6 |
| 30° | 0.00 | −16.7 | 2.00 | −11.6 | 0.58 | −18.9 |
| 60° | 1.65 | −8.9 | 6.00 | 8.7 | 0.00 | −20.6 |
| 90° | 6.00 | 16.7 | 8.00 | 20.0 | 0.00 | −20.6 |
| 120° | 6.00 | 16.7 | 6.00 | 8.7 | 0.58 | −18.9 |
| 150° | 5.90 | 16.1 | 2.00 | −11.6 | 3.68 | −9.6 |
| 180° | 0.10 | −16.3 | 0.00 | −20.0 | 8.32 | 6.8 |
| 210° | 0.00 | −16.7 | 2.00 | −11.6 | 11.42 | 18.4 |
| 240° | 1.65 | −8.9 | 6.00 | 8.7 | 12.00 | 20.6 |
| 270° | 6.00 | 16.7 | 8.00 | 20.0 | 12.00 | 20.6 |
| 300° | 6.00 | 16.7 | 6.00 | 8.7 | 11.42 | 18.4 |
| 330° | 5.90 | 16.1 | 2.00 | −11.6 | 8.32 | 6.8 |

Design swing: head 33.4°, wings 40.0°, tail 41.1°. Every 5° is in `levers.json`. Send the numbers and photos; they go in a dated log entry.

## 5. Wooden P1 (M3)

`template/p1-template.pdf` also holds the flat 6 mm parts at nominal size. The wooden dragon is planned for M3 (charter); recheck the template then before cutting.

## Bill of materials

- Printed: the parts above, 328.3 cm³ of solid volume, summed from the STL volumes that `npm run p1` prints, counts included. Infill makes the plastic used less than this.
- 1.75 mm PLA filament for pins, about 70 mm (2 x 14 mm and 4 x 8.5 mm, plus spare).
- Cyanoacrylate glue, gloves, flush cutters, fine sandpaper.
- Optional fallback: small rubber bands.
