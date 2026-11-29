# Project Charter 02: Automata

| Field | Value |
|---|---|
| Document | 02-CHARTER-automata |
| Version | 0.1 (draft for review) |
| Date | 2026-11-28 |
| Owner | Morgan |
| Working title | `automata` (software component: `camwright`) |
| Requirement prefix | `AUT` |
| Shortlist reference | B16 and D24 combined (ranks 2 and 3 of 26) |

## 1. Summary

Two linked deliverables. **Camwright** is a browser tool that converts a desired follower motion into a manufacturable disc cam profile, with design checks and an animated preview. **The pieces** are three hand-cranked wooden automata built from its output. The software removes trial and error from cam design. The pieces prove the software on real material.

## 2. Objectives and success criteria

| ID | Objective | Measure |
|---|---|---|
| O-1 | Correct cam mathematics | Library output matches analytical values within 0.01 mm on the test set |
| O-2 | Manufacturable output | A cam cut from an exported file produces measured follower lift within ±0.5 mm of the designed lift |
| O-3 | Three finished pieces | P1, P2, and P3 complete, photographed, and logged |
| O-4 | A usable public tool | The tool runs as a static page with no installation |
| O-5 | Content | One build video or photo series per piece |

## 3. Scope

**In scope**
- Disc (plate) cams with a translating follower on the cam centerline.
- Roller, pin, and flat-faced follower tips.
- Multiple cams on one shaft with phase offsets.
- SVG and DXF export, and a printable paper template.
- STL export of each cam as a flat plate (the outline extruded to a set thickness), for 3D-printed prototypes.
- Swing and contact-angle check of a pivoted lever pushed by a translating follower.

**Out of scope for v1.0**
- Oscillating (swinging) followers and offset followers.
- Linkage, crank-slider, and Geneva mechanism synthesis (candidate for v1.1).
- Three-dimensional output other than extruded flat cam plates, and dynamic force analysis.
- Electronics of any kind.

## 4. Requirements

### 4.1 Functional: motion definition

- **AUT-FR-001:** The tool **shall** accept a displacement diagram as an ordered list of segments, each with a type (rise, dwell, return), an angular span in degrees, and a lift in millimeters.
- **AUT-FR-002:** The tool **shall** reject a diagram whose spans do not sum to 360° or whose net lift over one revolution is not 0 mm.
- **AUT-FR-003:** The tool **shall** provide these motion laws for rise and return segments: simple harmonic, cycloidal, and 3-4-5 polynomial.
- **AUT-FR-004:** The tool **shall** let the diagram be edited both numerically and by dragging segment boundaries.

### 4.2 Functional: profile synthesis and checks

- **AUT-FR-010:** The tool **shall** compute the pitch curve and the cam profile for a given base circle radius and follower tip radius, at an angular resolution of 0.5° or finer.
- **AUT-FR-011:** The tool **shall** compute the pressure angle over the full revolution and flag any value above a configurable limit, with a default of 30°.
- **AUT-FR-012:** The tool **shall** compute the pitch-curve radius of curvature and flag undercutting where the minimum convex radius is not greater than the follower tip radius.
- **AUT-FR-013:** The tool **shall** flag any segment boundary with a discontinuity in velocity or acceleration, and name the motion law that causes it.
- **AUT-FR-014:** The tool **shall** suggest the smallest base circle radius, in 1 mm steps, that clears the pressure-angle and undercut checks.
- **AUT-FR-015:** The tool **shall** show an animated preview of cam and follower with displacement, velocity, and acceleration plots.
- **AUT-FR-016:** The tool **shall** compute, for a pivoted lever with a flat face pushed by the round top end of a translating follower, the lever angle and the contact angle over the full revolution, and flag any contact angle above a configurable limit, with a default of 30°.

### 4.3 Functional: output

- **AUT-FR-020:** The tool **shall** export the cam outline as SVG and DXF at 1:1 scale in millimeters.
- **AUT-FR-021:** Exports **shall** include a shaft bore of configurable diameter, a keying feature (D-flat or two-pin), and an engraved zero-angle mark and part label.
- **AUT-FR-022:** Exports **shall** apply a configurable kerf compensation, with a default of 0.00 mm.
- **AUT-FR-023:** The tool **shall** produce a printable template for US Letter paper with a 50 mm scale-check bar, for hand cutting.
- **AUT-FR-024:** The tool **shall** save and load a complete design as a JSON file.
- **AUT-FR-025:** The tool **shall** support at least 4 cams on one shaft, each with its own diagram and phase offset, previewed together.
- **AUT-FR-026:** The tool **shall** export each cam as an STL file of its outline extruded to a configurable thickness, with a default of 6 mm, including the shaft bore and keying feature, at 1:1 scale in millimeters.
- **AUT-FR-027:** STL exports **shall** apply a configurable fit clearance to the bore and keying feature, with a default of 0.2 mm (assumption, to be set from a printed test coupon).

### 4.4 Non-functional

- **AUT-NFR-001:** The tool **shall** run entirely in the browser with no server component.
- **AUT-NFR-002:** The mathematics **shall** live in a pure library with no user-interface dependencies and with unit tests.
- **AUT-NFR-003:** The unit tests **shall** include analytical checks for each motion law, including: displacement equals half the lift at the segment midpoint, and velocity equals 0 at both segment ends for cycloidal and 3-4-5 polynomial laws.
- **AUT-NFR-004:** The tool **shall** be usable at a viewport width of 400 px.

### 4.5 Physical pieces

- **AUT-FR-030 (P1):** A dragon on one shaft with three cams, with wings that flap, a head that nods and a tail that lifts, using at least 2 motion laws. A printed prototype **shall** be built from exported STL files. A wooden version **shall** be cut from the printed template at M3.
- **AUT-FR-031 (P2):** A three-cam piece on a common shaft with phase offsets, cut from exported files.
- **AUT-FR-032 (P3):** An original scene of the owner's design using at least 3 followers and 2 different motion laws.
- **AUT-FR-033:** Each piece **shall** have a build-log entry with the design JSON, a bill of materials, photos, and measured follower lift compared with designed lift.

### 4.6 Safety and compliance

- **AUT-SR-001:** Eye protection **shall** be worn for all cutting, drilling, and sanding. Dust extraction or a rated dust mask **shall** be used when sanding.
- **AUT-SR-002:** Workpieces **shall** be clamped, not hand-held, at the saw and the drill.
- **AUT-SR-003:** Laser cutting **shall** use an interlocked enclosure with fume extraction, operated per ANSI Z136.1. Only known laser-safe materials **shall** be cut. PVC and vinyl **shall not** be cut, since they release chlorine compounds.
- **AUT-SR-004:** A piece given to a child **shall** have no detachable small parts and a non-toxic finish. A piece offered for sale as a toy **shall** meet ASTM F963.
- **AUT-SR-005:** The tool **shall** state that its checks are kinematic design aids and not a strength or safety analysis.
- **AUT-SR-006:** 3D printing **shall** be done in a ventilated space and supervised per the printer manufacturer's instructions. Printed parts **shall** be handled only after the bed and nozzle have cooled.

## 5. Technical approach

- **Kinematics:** each motion law gives follower displacement s(θ) over a segment of span β and lift h. Cycloidal: s = h·(θ/β − sin(2πθ/β)/(2π)). The pitch curve is the path of the follower tip center in the cam frame. The cam surface is the pitch curve offset inward by the tip radius.
- **Why the checks matter:** a pressure angle above about 30° on a translating follower pushes the follower sideways into its guide, which is the main cause of binding in wooden mechanisms. Undercutting produces a cam that cannot deliver the designed motion at all.
- **Stack (proposed):** TypeScript, a static build, a test runner, deployment as a static page. See D-01.
- **Material baseline:** 6 mm birch plywood for frames and cams, 6 mm hardwood dowel shafts in 6.5 mm clearance holes.
- **Prototypes:** the first prototypes are 3D printed (material to be chosen; PLA assumed), using the same 6 mm thickness and shaft sizes, so that a printed prototype checks the design before wood is cut.

## 6. Repository structure

```
projects/02-automata/
├── CHARTER.md
├── docs/{decisions,log,traceability.md}
├── camwright/
│   ├── core/            # motion laws, profile synthesis, checks (pure library)
│   ├── app/             # user interface
│   └── tests/
├── designs/             # one JSON per cam set
└── pieces/{p1,p2,p3}/   # BOM, exports, photos, measurements
```

## 7. Open decisions

| ID | Decision | Options | Due |
|---|---|---|---|
| D-01 | Language and stack | (a) TypeScript static app. (b) Python library with a notebook front end. Tradeoff: reach and no-install use versus speed of numeric work | M0 |
| D-02 | Cutting method for P2 and P3 | (a) Makerspace or library laser. (b) Online cutting service. (c) Scroll saw from templates. (d) 3D printing. Tradeoff: precision and repeatability versus cost and access | M2 |
| D-03 | Default follower tip | Pin, roller, or flat face. Depends on what builds reliably in printed prototypes and in wood | M1 |
| D-04 | Publication | Private, public tool only, or public tool with build logs | M4 |

## 8. Milestones

| ID | Name | Acceptance criteria | Estimate |
|---|---|---|---|
| M0 | Mathematics core | Three motion laws, profile synthesis, pressure-angle and undercut checks, unit tests passing (FR-003, FR-010 to FR-013, NFR-002, NFR-003). D-01 recorded | 1 weekend |
| M1 | P1 prototype, STL and template export | STL export (FR-026, FR-027). Lever check (FR-016). P1 dragon printed and assembled, with rod lifts and lever swings measured and logged. D-03 recorded. The template (FR-023) stays verified in software; its hand-cut use moves to M3 | 1 to 2 weekends |
| M2 | Interactive tool | Diagram editor, animated preview, SVG and DXF export, save and load (FR-001, FR-002, FR-004, FR-014, FR-015, FR-020 to FR-024) | 2 to 3 weekends |
| M3 | Multi-cam and P2 | Multi-cam shaft support (FR-025). P2 cut from exports and assembled. O-2 measured. The wooden P1 dragon, cut from the template | 2 weekends |
| M4 | P3 and release | P3 complete. Tool deployed. Build content published per D-04 | 2 to 4 weekends |

## 9. Budget

| Item | Estimate |
|---|---|
| Plywood, dowel, glue, finish for three pieces | US$40 to 90 |
| Hand tools if not already owned (coping or scroll saw, clamps, drill bits) | US$0 to 150 |
| Laser access or cutting service for P2 and P3 | US$0 to 80 |
| Software | US$0 |

## 10. Risks

| Risk | Effect | Mitigation |
|---|---|---|
| Friction and binding in wooden guides | Pieces stall | Clearance holes, waxed shafts, pressure-angle limit, gravity return with adequate follower weight |
| Kerf and material thickness variation | Loose or tight fits | Kerf parameter (FR-022), a test coupon before each cut job |
| Printed parts shrink or fit tightly | Shafts bind or cams slip | Fit clearance (FR-027), a printed test coupon before each print job |
| Software scope growth into a general mechanism simulator | M2 never closes | Scope in section 3 is fixed for v1.0. New mechanism types go to a v1.1 list |
| No laser access | P2 and P3 delayed | Template path (FR-023) works for every piece |

## 11. Definition of done

- Every requirement in section 4 has evidence in `docs/traceability.md`: a test for software requirements, a dated photo and measurement for physical ones.
- Three pieces are complete with build logs.

## 12. First-session tasks for Claude Code

1. Create the project folder structure in section 6.
2. Create decision stubs D-01 through D-04 with the options and tradeoffs listed.
3. Implement the mathematics core for M0 in the stack recommended for D-01, with the unit tests in NFR-003, and show the test output.
4. Generate one worked example: 40 mm base circle radius, 20 mm lift, cycloidal rise over 120°, dwell 60°, cycloidal return over 120°, dwell 60°. Report maximum pressure angle and minimum radius of curvature, and export the profile as SVG.
5. Stop for owner review before M1.
