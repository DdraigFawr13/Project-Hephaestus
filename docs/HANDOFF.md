# Handoff

Updated: 2026-12-08. A fresh session must be able to continue from this file alone. Keep it to 60 lines; move finished entries to `docs/archive/handoff-YYYY-MM.md`.

## Phase

Automata M1 in progress: software merged in PR #19 (2026-11-29). P1 is being redesigned as a three-motion dragon; its spec (`projects/02-automata/docs/specs/p1-dragon.md`) was approved and merged in PR #20 (2026-11-29). Slice S1 (lever check, AUT-FR-016, and the charter change) merged in PR #21 and slice S2 (dragon parts and STL files) in PR #22 (2026-11-29). Next: Morgan prints, assembles and measures. Set-up and Automata M0 merged (PR #1). Projects 01 and 03 have not started.

## Plan map

Shown at the start of a session and when asking the owner to approve a PR or a merge (WS-08). One line per step, marked done ✔, now ▶ or later ○.

- ✔ Set-up: layout, charters, README, AGENTS/CLAUDE, traceability, decision stubs, shared rules `v5.3.0`, CI (PR #1).
- ✔ Automata M0: math core, 22 tests, worked example (PR #1). D-01 decided 2026-11-29.
- ▶ Automata M1: ✔ STL export (AUT-FR-026, FR-027), fit coupon, template (AUT-FR-023), P1 files, Python check (PR #19 merged). ✔ P1 dragon spec approved (PR #20); ✔ S1 lever check (AUT-FR-016) plus the approved charter change (PR #21); ✔ S2 dragon parts and STLs (PR #22); ▶ Morgan prints, assembles and measures. Wooden P1 moves to M3 (charter, PR #21). D-03 decided (pin tip).
- ▶ Automata P3 knights (M4 piece, designed early): ✔ concepts, joints and 3D mock-ups v1-v6; ✔ drive chosen (pull lines); ▶ spec draft awaiting Morgan's approval (PR #24); ○ S1 line and link checks; ○ S2 red test knight; ○ S3 full duel.
- ○ Automata M2 to M4 per charter.
- ○ PLC Process Bench M0 and Garden Sonification M0: when Morgan directs.

## Just done

- 2026-12-08 P3 knights draft spec `projects/02-automata/docs/specs/p3-knights.md` (draft PR #24): rocker levers and pull lines, proposed AUT-FR-017/018, slices S1-S3. Three fresh reviews; findings fixed. Mock-up sources in the project files folder `automata-knights/`.
- 2026-11-29 S2 merged in PR #22: `npm run p1` writes 24 dragon part STLs plus coupon (watertight), `levers.json`, template with lever protractor, assembly drawing; exits 1 on a failed check. 53 tests pass; `m1_check.py` 32/32. Ten size and naming fixes to the spec's design numbers: `projects/02-automata/docs/log/2026-11-29-p1-dragon-parts.md`. `core/triangulate.ts` bridge bug fixed.
- 2026-11-29 S1 merged in PR #21: `camwright/core/lever.ts` (`leverMotion`, `centredRodLength`) and `tests/lever.test.ts` (10 tests: spec hand values and the P1 table rod lengths and angles within 0.05 mm and 0.05°); 47 tests pass. The spec's charter change applied verbatim (scope, AUT-FR-016, AUT-FR-030, M1 and M3). Traceability FR-016 Verified in software.
- 2026-11-29 P1 dragon spec written and checked by three fresh reviewers (two rounds, all findings fixed); approval page with animated mock-up: https://claude.ai/artifact/S1rXMBtEcrm2cdfdUVwgKf (collection `dragon-approval`).
- 2026-11-29 Automata M1 software merged in [PR #19](https://github.com/DdraigFawr13/Project-Hephaestus/pull/19): STL plates, fit coupon, US Letter PDF template, P1 parts and build notes (`projects/02-automata/pieces/p1/README.md`), D-03 Accepted (pin tip), sun figure, Python check 15/15 (`projects/02-automata/docs/log/2026-11-29-m1-exports-and-p1-files.md`). 37 tests pass.
- 2026-11-29 Set-up and Automata M0 on [PR #1](https://github.com/DdraigFawr13/Project-Hephaestus/pull/1), branch `claude/project-thread-ult1o3`. Worked example: `projects/02-automata/docs/log/2026-11-29-m0-worked-example.md`.

## Next

1. Morgan prints the coupon, then the parts, and assembles in stages per `projects/02-automata/pieces/p1/README.md`; log rod lifts and lever angles (AUT-FR-033) in a dated log entry. Adjust `printClearance` if the coupon says so.
2. Morgan approves or changes the P3 spec on its approval form; then S1 in a fresh session.
3. At M2: mock-up first, then choose plain TypeScript or a UI framework; add install support (manifest, offline cache).

## Open questions

- Bootstrap task 5: issues #2 to #16 are one per milestone (15), with a checkbox per acceptance criterion and labels for project and `M0` to `M4`. The session tools cannot create GitHub milestone objects; Morgan can add them in the app. Split into one issue per criterion only if Morgan wants.

## Decisions since the last plan update

- 2026-12-08 Morgan chose pull lines over pulleys for the P3 knights (decision card), with a red test knight first.
- 2026-11-30 Morgan (knights forms): P3 is a full two-knight duel, fall flat, 1:3 gear, slim knights at dragon size, design now and print after the dragon is measured, link check in camwright first.
- 2026-11-29 Morgan approved the P1 dragon spec, mock-up and its proposed charter change ("Approved, start building", https://claude.ai/artifact/S1rXMBtEcrm2cdfdUVwgKf).
- 2026-11-29 Morgan (concepts form https://claude.ai/artifact/2HyuznkVrh1T6oyc6K1eKs): P1 becomes a dragon with flapping wings, nodding head and lifting tail; skip the sun P1; add lever checks to the tool. Charter change proposed in the spec, not applied.
- 2026-11-29 Morgan, all projects: once the spec and mock-ups are approved, merge PRs when they are ready (checks green, no conflict) without asking again.
- 2026-11-29 M1 form (https://claude.ai/artifact/7bAgPrXwkA4M8AJa4XYQwA): PLA, Bambu Lab X1 Carbon, pin tip (D-03 Accepted), printed D-shaft, a figure that is "not just a plain disc" (now a sun).
- 2026-11-29 Charter change for 3D-printed prototypes approved (PR #17 description); PR #17 merged.
- 2026-11-29 Automata D-01 Accepted: TypeScript, installable web app; Python check per milestone worked example; M2 UI approach decided from a mock-up. [Form](https://claude.ai/artifact/TQfoy4Nrz8GdreH9YYFYqv).
- 2026-11-29 D-001 to D-003 in `docs/DECISIONS.md` Accepted with PR #1 (Morgan "I approve the initial pr").
