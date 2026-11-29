# Traceability: Project Charter 02: Automata

One row per requirement in `CHARTER.md`. A requirement closes only with evidence: an automated test, a recorded measurement, or a dated inspection note with a photo. Update the row in the same change that adds the evidence.

| ID | Requirement | Verification method | Evidence | Status |
|---|---|---|---|---|
| AUT-FR-001 | The tool shall accept a displacement diagram as an ordered list of segments, each with a type (rise, dwell, return), an angular span in degrees, and a lift in millimeters. |  |  | Open |
| AUT-FR-002 | The tool shall reject a diagram whose spans do not sum to 360° or whose net lift over one revolution is not 0 mm. | Automated test | `camwright/tests/motion.test.ts` "AUT-FR-002: rejects spans…" | Verified (M0, ahead of M2) |
| AUT-FR-003 | The tool shall provide these motion laws for rise and return segments: simple harmonic, cycloidal, and 3-4-5 polynomial. | Automated test | `camwright/tests/motion.test.ts`: per-law displacement, derivative and end-value tests | Verified |
| AUT-FR-004 | The tool shall let the diagram be edited both numerically and by dragging segment boundaries. |  |  | Open |
| AUT-FR-010 | The tool shall compute the pitch curve and the cam profile for a given base circle radius and follower tip radius, at an angular resolution of 0.5° or finer. | Automated test | `camwright/tests/profile.test.ts` "AUT-FR-010" tests (resolution, pitch radius, offset distance) | Verified for roller, pin and knife tips; flat face open (D-03) |
| AUT-FR-011 | The tool shall compute the pressure angle over the full revolution and flag any value above a configurable limit, with a default of 30°. | Automated test | `camwright/tests/profile.test.ts` "AUT-FR-011" tests (hand value 20.905° at rise midpoint; 30° default) | Verified |
| AUT-FR-012 | The tool shall compute the pitch-curve radius of curvature and flag undercutting where the minimum convex radius is not greater than the follower tip radius. | Automated test | `camwright/tests/profile.test.ts` "AUT-FR-012" tests (dwell ρ = R; three-point circle; hand-calculated undercut case) | Verified for round tips |
| AUT-FR-013 | The tool shall flag any segment boundary with a discontinuity in velocity or acceleration, and name the motion law that causes it. | Automated test | `camwright/tests/profile.test.ts` "AUT-FR-013" tests | Verified |
| AUT-FR-014 | The tool shall suggest the smallest base circle radius, in 1 mm steps, that clears the pressure-angle and undercut checks. |  |  | Open |
| AUT-FR-015 | The tool shall show an animated preview of cam and follower with displacement, velocity, and acceleration plots. |  |  | Open |
| AUT-FR-020 | The tool shall export the cam outline as SVG and DXF at 1:1 scale in millimeters. | Inspection | `designs/m0-worked-example-tip*.svg` (outline only, 1:1 mm) | Partial: outline only; bore, key, mark and DXF are M2 |
| AUT-FR-021 | Exports shall include a shaft bore of configurable diameter, a keying feature (D-flat or two-pin), and an engraved zero-angle mark and part label. | Automated test, inspection | `camwright/tests/export.test.ts` "AUT-FR-021" tests (D-flat and two-pin keying, 0° and 90° marks); `pieces/p1/print/cam.stl` | Partial: STL and template have bore, key and marks; engraved label and SVG/DXF are M2 |
| AUT-FR-022 | Exports shall apply a configurable kerf compensation, with a default of 0.00 mm. |  |  | Open |
| AUT-FR-023 | The tool shall produce a printable template for US Letter paper with a 50 mm scale-check bar, for hand cutting. | Automated test, independent check | `camwright/tests/export.test.ts` "AUT-FR-023" tests; `checks/m1_check.py` (Letter pages, 49.9999 mm bars); `pieces/p1/template/p1-template.pdf` | Verified in software; hand-cut use with P1 (AUT-FR-030) |
| AUT-FR-024 | The tool shall save and load a complete design as a JSON file. |  |  | Open |
| AUT-FR-025 | The tool shall support at least 4 cams on one shaft, each with its own diagram and phase offset, previewed together. |  |  | Open |
| AUT-FR-026 | The tool shall export each cam as an STL file of its outline extruded to a configurable thickness, with a default of 6 mm, including the shaft bore and keying feature, at 1:1 scale in millimeters. | Automated test, independent check | `camwright/tests/export.test.ts` "AUT-FR-026" tests (watertight, 6 mm default, 1:1); `checks/m1_check.py` log 2026-11-29 | Verified in software; printed part pending |
| AUT-FR-027 | STL exports shall apply a configurable fit clearance to the bore and keying feature, with a default of 0.2 mm (assumption, to be set from a printed test coupon). | Automated test | `camwright/tests/export.test.ts` "AUT-FR-027" (0.2 mm default widens the D by 0.2 mm per side) | Implemented; default to be confirmed from `pieces/p1/print/fit-coupon.stl` |
| AUT-NFR-001 | The tool shall run entirely in the browser with no server component. |  |  | Open |
| AUT-NFR-002 | The mathematics shall live in a pure library with no user-interface dependencies and with unit tests. | Inspection | `camwright/core/` imports only its own modules; no UI code | Verified (M0) |
| AUT-NFR-003 | The unit tests shall include analytical checks for each motion law, including: displacement equals half the lift at the segment midpoint, and velocity equals 0 at both segment ends for cycloidal and 3-4-5 polynomial laws. | Automated test | `camwright/tests/motion.test.ts`: midpoint h/2 for all laws; v = 0 and a = 0 at both ends for cycloidal and 3-4-5 | Verified |
| AUT-NFR-004 | The tool shall be usable at a viewport width of 400 px. |  |  | Open |
| AUT-FR-030 | (P1) A single-cam piece with one figure that rises and falls once per crank revolution. The cam shall be hand cut from the printed template. |  |  | Open |
| AUT-FR-031 | (P2) A three-cam piece on a common shaft with phase offsets, cut from exported files. |  |  | Open |
| AUT-FR-032 | (P3) An original scene of the owner's design using at least 3 followers and 2 different motion laws. |  |  | Open |
| AUT-FR-033 | Each piece shall have a build-log entry with the design JSON, a bill of materials, photos, and measured follower lift compared with designed lift. |  |  | Open |
| AUT-SR-001 | Eye protection shall be worn for all cutting, drilling, and sanding. Dust extraction or a rated dust mask shall be used when sanding. |  |  | Open |
| AUT-SR-002 | Workpieces shall be clamped, not hand-held, at the saw and the drill. |  |  | Open |
| AUT-SR-003 | Laser cutting shall use an interlocked enclosure with fume extraction, operated per ANSI Z136.1. Only known laser-safe materials shall be cut. PVC and vinyl shall not be cut, since they release chlorine compounds. |  |  | Open |
| AUT-SR-004 | A piece given to a child shall have no detachable small parts and a non-toxic finish. A piece offered for sale as a toy shall meet ASTM F963. |  |  | Open |
| AUT-SR-005 | The tool shall state that its checks are kinematic design aids and not a strength or safety analysis. | Inspection | `CHECK_NOTICE` in `camwright/core/checks.ts`, printed by `npm run example` | Partial: shown in the UI at M2 |
| AUT-SR-006 | 3D printing shall be done in a ventilated space and supervised per the printer manufacturer's instructions. Printed parts shall be handled only after the bed and nozzle have cooled. |  |  | Open |
