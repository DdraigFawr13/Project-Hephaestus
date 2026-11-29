# Prompt: model the P1 dragon in CAD and Blender

Copy everything below the line into Claude (or another assistant) on the PC. It assumes the assistant can read the repository, either cloned or as uploaded files. "CAD" here means SolidWorks; the same steps work in Fusion, Onshape or FreeCAD.

---

You are helping me model a 3D-printed, hand-cranked automaton (a dragon) in two programs on my PC:

1. SolidWorks (or my CAD program): a parametric part file for every part and one assembly with mates, so I can edit sizes later.
2. Blender: an animated assembly turning through one full crank revolution, for a render and a turntable video.

The design already exists as code and STL files. Your job is to rebuild it faithfully, not to redesign it. If something below disagrees with the repository files, the files win; tell me what disagreed.

## Source files (repository DdraigFawr13/Project-Hephaestus, folder projects/02-automata)

Read these first, in this order:
- `pieces/p1/README.md`: parts list, counts, assembly order, measurement table.
- `docs/specs/p1-dragon.md`: the approved design, section Design.
- `docs/log/2026-11-29-p1-dragon-parts.md`: ten changes made to the spec's sizes while building. The code and STLs include them; the spec's Design section does not.
- `camwright/scripts/p1-parts.ts`: the exact outline of every part (point lists in millimetres) and every size constant. This is the source of truth for geometry.
- `designs/p1.json`: the three cam motions (segments, laws, lifts, phases, base radii) and lever sizes.
- `pieces/p1/levers.json`: rod lift (mm) and lever angle (degrees) for each cam at every 5 degrees of shaft angle. Use it for the animation.
- `pieces/p1/print/*.stl`: the 26 printed parts, millimetres, laid flat for printing (not in assembly position). Use them as reference bodies and to check your models.
- `pieces/p1/p1-assembly.svg`: side and front views at shaft angles 0, 60 and 120 degrees.

## Coordinates and units

- Millimetres. Assembly frame: x across, y along the shaft, z up. Base top at z = 0. Shaft axis along y at z = 45.
- Crank end is +y. The head end is −y, the tail end is +y.
- Shaft angle: seen from the crank end, the crank turns anticlockwise and the shaft angle increases. At shaft angle 0 the crank arm points straight up.
- Plates are 6 mm thick unless stated. Rods are 6 x 6 mm.

## Parts and where each sits (at shaft angle 0)

Frame:
- Base: 100 x 140 x 6, x ±50, y ±70, z −6 to 0. Four slots for upright tabs, one 3 mm hook hole at (x 30, y 0).
- Uprights (2): plates in the x-z plane, x ±20, z 0 to 120, at y 60 to 66 and y −66 to −60. Two tabs into the base. 6.9 mm running hole (6.5 + 2 x 0.2 clearance) at z 45. Closed slot for the lower guide tab at z 88 to 94; open slot at the top for the upper guide tab (z 114 to 120).
- Lower guide: x-y plate, x ±15, y ±60 plus tabs (x ±8) to y ±66, z 88 to 94. Three 6.4 mm square rod holes at y −40, 0, +40 on x = 0.
- Upper guide: the same at z 114 to 120, plus four slots for the body feet at x ±(3.5 to 9.5), y ±(17 to 23).

Shaft line (all on the shaft, D-bores 6 mm with a 0.5 mm flat, plus 0.2 mm clearance per side):
- D-shaft: 146 long, y −73 to +73.
- From the crank end inward: crank (y 66.5 to 72.5, throw 35 mm, handle hole at the end), upright, short spacer (16.5, Ø12), tail cam (y 37 to 43), long spacer (34), wing cam (y −3 to 3), long spacer (34), head cam (y −43 to −37), short spacer, upright, collar (Ø16, y −72.5 to −66.5).
- Handle peg: Ø6 x 25, in the crank's end hole.

Cams (6 mm plates; profiles from the cam formulas, see below):
- Head: y −40, phase 45°, base circle 30 mm, 3-4-5 polynomial, two nods per turn (rise 6 mm over 40°, dwell 60°, return 40°, dwell 40°, repeated).
- Wings: y 0, phase 0°, base circle 25 mm, simple harmonic, rise 8 mm over 90°, return over 90°, repeated.
- Tail: y +40, phase 90°, base circle 25 mm, cycloidal, rise 12 mm over 150°, dwell 30°, return 150°, dwell 30°.
- Each cam has a big hole (Ø3, cam angle 0) and a small hole (Ø1.5, cam angle 90) at radius (base − 7). The cam's modelled +z face points toward the crank end.

Rods (followers; tip radius 3 mm; each rides on its cam at x = 0):
- Head rod: 6 x 6 bar, centre-to-centre 61.692 mm. The bottom end is rounded r 3 in the x-z plane (across the cam). The top end is rounded r 3 in the y-z plane (along the lever). Model it as the intersection of two extrusions.
- Tail rod: the same shape, 58.524 mm centre to centre.
- Wing rod: x-z profile 6 thick in y: stem x ±3 with a round bottom (r 3), and a T-cap at the top, 84.616 mm above the tip centre: a bar x −17 to 17, 3 mm tall (top at the cap line), with full r 3 circles at x ±17.
- Rod tip centre height = 45 + base radius + 3 + lift (lift from levers.json).

Body (dragon torso, two sides with a 7.0 mm gap):
- Body sides: y-z plates 6 thick at x 3.5 to 9.5 and x −9.5 to −3.5. Outline: `bodyOutline()` in p1-parts.ts. It includes feet tabs into the upper guide and a notch at the top, y ±6 down to z 151. Blind pivot holes Ø2.4, 4 mm deep from the inner face, at (y −30, z 150) and (y 24, z 145). Left and right are mirror images.
- Body spacers (2): 10 x 10 x 7.0 blocks at y ±20, z 125 to 135, between the sides.

Levers (the moving parts that show):
- Head (neck and head): y-z plate 6 thick in the gap, outline HEAD_OUTLINE, pivot (y −30, z 150). Its underside at z 146 is the face the head rod pushes. Eye hole Ø3 at (y −56, z 163).
- Tail: y-z plate, outline TAIL_OUTLINE, pivot (y 24, z 145), face at z 141. Hook hole Ø3 at (y 72, z 147).
- Wings (2): x-y plates 4 thick, outline WING_OUTLINE for the +x wing (mirror for −x). At rest the underside is at z 165 and the inner edge at x ±13. Hinge pins along y at (x ±6, z 168).
- Wing knuckles (4): x-z profile 4 thick at y ±(10.5 to 14.5), glued on the wing top, wrapping the pin (`knuckle()`).
- Hinge brackets (4): x-z profile 4 thick at y ±(6 to 10), on the body top z 162, pin hole at z 168 (`bracket()`).
- Pins: Ø1.75 filament. Two 14 mm lever pins, four 8.5 mm wing pins.

## Motion

- For each cam, cam angle = shaft angle − phase. Rod lift and lever angle at every 5° are in levers.json (angleDegByShaft: shaftDeg, liftMm, angleDeg).
- Lever angle is positive when the heavy end rises. Head: rotate about its pivot so the head end (−y) rises for positive angles. Tail: the tail end (+y) rises for positive angles. Wings: about their hinge pins; the tips rise for positive angles, mirrored on the −x side.
- Ranges: head ±16.7°, wings ±20.0°, tail ±20.6°.

## Cam profiles

Build each cam outline from the formulas, not by tracing the STL:
- s(θ) from the segments in designs/p1.json. Simple harmonic s = h/2 (1 − cos πu); cycloidal s = h (u − sin 2πu / 2π); 3-4-5 s = h (10u³ − 15u⁴ + 6u⁵), with u = local angle / span.
- Pitch radius R = base + 3 + s. The follower sits on +y; cam angle θ is at polar angle 90° − θ. The cam surface is the pitch curve offset inward by 3 mm along the normal (see camwright/core/profile.ts).
- Turn the outline by −phase about the bore centre, but not the D-bore.
- In SolidWorks, write the points every 0.5° to a text file (x y z per line, z = 0) and use Curve Through XYZ Points, then convert it to a sketch. Check each cam against its STL: the outlines should agree within 0.01 mm.

## What to produce

SolidWorks (or my CAD program):
1. One part per STL name (26 including the fit coupon and peg), with sizes driven by global variables or equations for: plate thickness, print clearance (0.2), shaft Ø, rod section, pin hole sizes, base radii.
2. An assembly placed in the coordinates above at shaft angle 0, with mates: concentric on the shaft and pins, coincident on faces. Add a cam-follower mate (or a tangent mate) between each rod tip and its cam, and between each lever face and its rod's top, so dragging the crank turns everything.
3. An interference check at shaft angles 0, 60, 120, 180, 240 and 300. Report any interference with its volume. There should be none.
4. A drawing sheet with the exploded view and a bill of materials matching the README table.
5. Save as `projects/02-automata/pieces/p1/cad/` (parts, assembly, drawing as PDF), and STEP exports of the assembly.

Blender:
1. Import each STL (units: millimetres, scale 0.001 if the scene is in metres) and place it in the assembly coordinates above. Name objects after the STL files.
2. Add an empty "shaft_angle" with a custom property 0 to 360. Drive the shaft, cams, crank and handle rotation from it. Drive each rod's z and each lever's rotation from levers.json (load it with a Python script and set keyframes every 5°, linear interpolation), not by eye.
3. Animate one turn over 240 frames, looping. Turntable camera plus one fixed side camera.
4. Materials by role: frame wood-tan, cams orange, rods blue, body green, levers red, wings purple.
5. Save `p1-dragon.blend` and render a 1920 x 1080 still at shaft angle 60° and an MP4 of the turn.

## Rules

- Do not change sizes to make something fit. If you find a clash, stop and tell me the parts, the shaft angle and the overlap.
- Copy every number and name from the files; do not guess. Mark anything you had to assume.
- Report at the end: which files you made, the interference results, and anything that disagreed with the repository.
