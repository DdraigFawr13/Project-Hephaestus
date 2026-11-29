# Handoff

Updated: 2026-11-29. A fresh session must be able to continue from this file alone. Keep it to 60 lines; move finished entries to `docs/archive/handoff-YYYY-MM.md`.

## Phase

Repo set-up (bootstrap tasks 1 to 6) and Automata M0 merged as PR #1 (Morgan approved 2026-11-29). Automata D-01 decided: TypeScript as an installable web app. Projects 01 and 03 have not started.

## Plan map

Shown at the start of a session and when asking the owner to approve a PR or a merge (WS-08). One line per step, marked done ✔, now ▶ or later ○.

- ✔ Set-up: layout, charters, README, AGENTS/CLAUDE, traceability, decision stubs, shared rules `v5.3.0`, CI (PR #1).
- ✔ Automata M0: math core, 22 tests, worked example (PR #1). D-01 decided 2026-11-29.
- ○ Automata M1 (charter as changed 2026-11-29): STL export (AUT-FR-026, FR-027), P1 printed prototype and measured, printable template (AUT-FR-023), wooden P1, D-03. Fresh session.
- ○ Automata M2 to M4 per charter.
- ○ PLC Process Bench M0 and Garden Sonification M0: when Morgan directs.

## Just done

- 2026-11-29 Set-up and Automata M0 on [PR #1](https://github.com/DdraigFawr13/Project-Hephaestus/pull/1), branch `claude/project-thread-ult1o3`. Worked example: `projects/02-automata/docs/log/2026-11-29-m0-worked-example.md`.

## Next

1. Start Automata M1 in a fresh session once Morgan approves. Morgan (2026-11-29): the first prototypes will be 3D printed. Morgan approved the charter change proposed in PR #17 (decision card, 2026-11-29); it is applied to CHARTER.md and traceability.md in PR #18 (STL export AUT-FR-026/027, print safety AUT-SR-006, M1 adds a printed P1 prototype). Then M1: STL export, printed P1, template (AUT-FR-023), wooden P1, D-03. Run the independent Python check on M1's worked example and log it.
2. At M2: mock-up first, then choose plain TypeScript or a UI framework; add install support (manifest, offline cache).

## Open questions

- Print material is assumed PLA, not confirmed by Morgan.

- Automata worked example: the charter gives no tip radius. Reported for 0 mm and 3 mm (a 6 mm dowel pin); D-03 sets the default.
- Bootstrap task 5: issues #2 to #16 are one per milestone (15), with a checkbox per acceptance criterion and labels for project and `M0` to `M4`. The session tools cannot create GitHub milestone objects; Morgan can add them in the app. Split into one issue per criterion only if Morgan wants.

## Decisions since the last plan update

- 2026-11-29 Charter change for 3D-printed prototypes approved (PR #17 description); PR #17 merged.
- 2026-11-29 Automata D-01 Accepted: TypeScript, installable web app; Python check per milestone worked example; M2 UI approach decided from a mock-up. [Form](https://claude.ai/artifact/TQfoy4Nrz8GdreH9YYFYqv).
- 2026-11-29 D-001 to D-003 in `docs/DECISIONS.md` Accepted with PR #1 (Morgan "I approve the initial pr").
