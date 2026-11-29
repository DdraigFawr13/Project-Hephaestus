# P1: single-cam piece

One follower rises 20 mm and falls once per crank turn (AUT-FR-030). Design: `designs/p1.json` (the M0 worked-example motion with a 3 mm pin tip). Regenerate every file here with `cd camwright && npm run p1`.

![Assembly: front at 0° and 150°, side view](p1-assembly.svg)

## Safety

- Print in a ventilated space and supervise the printer as its manufacturer says. Handle parts only after the bed and nozzle have cooled (AUT-SR-006).
- Wear eye protection for cutting, drilling and sanding; use dust extraction or a rated mask when sanding (AUT-SR-001). Clamp work at the saw and drill (AUT-SR-002).
- The checks in camwright are kinematic design aids, not a strength or safety analysis (AUT-SR-005).

## 1. Print the fit coupon first

Files: `print/fit-coupon.stl` (4 mm plate) and `print/fit-coupon-peg.stl` (15 mm D-shaft).

- The coupon has four D-holes and four square holes. Dots above each pair show the clearance per side: 1 dot = 0.1 mm, 2 = 0.2 mm, 3 = 0.3 mm, 4 = 0.4 mm.
- Push the peg into each D-hole. Pick the smallest clearance where the peg goes in by hand and does not wobble. Do the same with the follower print later in the square holes, or use a 6 mm square offcut.
- If the answer is not 2 dots (0.2 mm), change `plate.printClearance` in `designs/p1.json`, run `npm run p1`, and log the result (AUT-FR-027).

## 2. Print the parts

Material: PLA (Morgan, 2026-11-29; PETG also works, but recheck the fit with the coupon). Printer: Bambu Lab X1 Carbon, 256 x 256 mm bed, so every part fits as exported. Slicer settings are suggestions, not tested: 0.2 mm layers, 3 walls, 20% infill, no supports. Every plate prints flat as exported.

| File | Print | What it is |
|---|---|---|
| `print/cam.stl` | 1 | Cam, 6 mm, D-bore. Big hole = 0°, small hole = 90° |
| `print/upright-x2.stl` | 2 | Frame sides, 40 x 176 mm |
| `print/guide-x2.stl` | 2 | Follower guides |
| `print/follower.stl` | 1 | Follower bar with pin tip (D-03) and the figure: a sun with a face, which rises and sets |
| `print/base.stl` | 1 | Base, 100 x 80 mm |
| `print/crank.stl` | 1 | Crank arm, D-bore |
| `print/collar.stl` | 1 | Stops the shaft sliding out, D-bore |
| `print/handle.stl` | 1 | Handle peg, 6 x 25 mm (prints standing up) |
| `print/shaft.stl` | 1 | D-shaft, 36 mm, prints lying on its flat |

The longest part is the upright, 176 mm.

## 3. Assemble

1. Push the upright tabs into the base slots, flat faces inward. Glue (cyanoacrylate or PLA-safe glue).
2. Push the two guides' tabs through the upright slots, lower guide first. Glue.
3. Slide the shaft through the back upright, the cam and the front upright. Fit the collar on the back end and the crank on the front end, both against the uprights. Glue the collar and crank to the shaft; the cam's D holds it.
4. Turn the crank until the big hole on the cam points straight up. Drop the follower in from the top, tip first, until it rests on the cam.
5. Glue the handle peg into the crank.

## 4. Measure (AUT-FR-033, objective O-2)

1. Print `template/p1-template.pdf` page 2 at 100% and check the scale bar measures 50 mm. Cut out the angle dial and stick it to the front upright behind the crank, 0 at the top.
2. With the big cam hole up and the crank on 0, measure the height of the top of the sun above the base. Call it H0.
3. Turn the crank anticlockwise (seen from the front) to each 30° mark. The small hole should come to the top a quarter turn after the big one; if it comes from the other side, the cam is in back to front. Measure the height H, and log lift = H − H0.

| Dial | Designed lift (mm) | Measured lift (mm) | Difference (mm) |
|---|---|---|---|
| 0° | 0.00 | | |
| 30° | 1.82 | | |
| 60° | 10.00 | | |
| 90° | 18.18 | | |
| 120° | 20.00 | | |
| 150° | 20.00 | | |
| 180° | 20.00 | | |
| 210° | 18.18 | | |
| 240° | 10.00 | | |
| 270° | 1.82 | | |
| 300° | 0.00 | | |
| 330° | 0.00 | | |

O-2's target is within ±0.5 mm. Send the numbers and a photo; they go in a dated log entry.

## 5. Wooden P1

Print `template/p1-template.pdf` (3 pages, US Letter) at 100% and check each page's 50 mm bar. Glue the paper to 6 mm birch plywood, cut on the lines, drill at the crosses: 6.5 mm for the shaft holes in the uprights, 6 mm for the cam, crank and collar (sand or file the flat, or glue to a 6 mm dowel). Shaft and handle: 6 mm hardwood dowel (charter section 5). Assemble as above.

## Bill of materials

- Printed: the parts above. 192 cm³ of solid volume, summed from the STL volumes that `npm run p1` prints, with two uprights and two guides counted. Infill makes the plastic used less than this.
- Wood: 6 mm birch plywood, about 300 x 300 mm (estimate from the template layout); 6 mm hardwood dowel, about 70 mm.
- Wood glue or cyanoacrylate; sandpaper.
