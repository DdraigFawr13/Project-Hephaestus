# Handoff

Updated: 2026-11-29. A fresh session must be able to continue from this file alone. Keep it to 60 lines; move finished entries to `docs/archive/handoff-YYYY-MM.md`.

## Phase

Automata M1 in progress: software merged in PR #19 (2026-11-29); physical builds waiting on Morgan. Set-up and Automata M0 merged (PR #1). Projects 01 and 03 have not started.

## Plan map

Shown at the start of a session and when asking the owner to approve a PR or a merge (WS-08). One line per step, marked done ✔, now ▶ or later ○.

- ✔ Set-up: layout, charters, README, AGENTS/CLAUDE, traceability, decision stubs, shared rules `v5.3.0`, CI (PR #1).
- ✔ Automata M0: math core, 22 tests, worked example (PR #1). D-01 decided 2026-11-29.
- ▶ Automata M1: ✔ STL export (AUT-FR-026, FR-027), fit coupon, template (AUT-FR-023), P1 files, Python check (PR #19 merged). ○ Morgan prints, assembles and measures P1; ○ wooden P1. D-03 decided (pin tip).
- ○ Automata M2 to M4 per charter.
- ○ PLC Process Bench M0 and Garden Sonification M0: when Morgan directs.

## Just done

- 2026-11-29 Automata M1 software merged in [PR #19](https://github.com/DdraigFawr13/Project-Hephaestus/pull/19): STL plates, fit coupon, US Letter PDF template, P1 parts and build notes (`projects/02-automata/pieces/p1/README.md`), D-03 Accepted (pin tip), sun figure, Python check 15/15 (`projects/02-automata/docs/log/2026-11-29-m1-exports-and-p1-files.md`). 37 tests pass.
- 2026-11-29 Set-up and Automata M0 on [PR #1](https://github.com/DdraigFawr13/Project-Hephaestus/pull/1), branch `claude/project-thread-ult1o3`. Worked example: `projects/02-automata/docs/log/2026-11-29-m0-worked-example.md`.

## Next

1. Morgan prints the coupon, the P1 parts, assembles and measures (`pieces/p1/README.md` steps 1 to 4); log the numbers and photo per AUT-FR-033. Then the wooden P1 from the template. Tick issue #3 boxes as each closes.
2. At M2: mock-up first, then choose plain TypeScript or a UI framework; add install support (manifest, offline cache).

## Open questions

- Bootstrap task 5: issues #2 to #16 are one per milestone (15), with a checkbox per acceptance criterion and labels for project and `M0` to `M4`. The session tools cannot create GitHub milestone objects; Morgan can add them in the app. Split into one issue per criterion only if Morgan wants.

## Decisions since the last plan update

- 2026-11-29 Morgan, all projects: once the spec and mock-ups are approved, merge PRs when they are ready (checks green, no conflict) without asking again.
- 2026-11-29 M1 form (https://claude.ai/artifact/7bAgPrXwkA4M8AJa4XYQwA): PLA, Bambu Lab X1 Carbon, pin tip (D-03 Accepted), printed D-shaft, a figure that is "not just a plain disc" (now a sun).
- 2026-11-29 Charter change for 3D-printed prototypes approved (PR #17 description); PR #17 merged.
- 2026-11-29 Automata D-01 Accepted: TypeScript, installable web app; Python check per milestone worked example; M2 UI approach decided from a mock-up. [Form](https://claude.ai/artifact/TQfoy4Nrz8GdreH9YYFYqv).
- 2026-11-29 D-001 to D-003 in `docs/DECISIONS.md` Accepted with PR #1 (Morgan "I approve the initial pr").
