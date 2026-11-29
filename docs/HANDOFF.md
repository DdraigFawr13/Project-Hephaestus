# Handoff

Updated: 2026-11-29. A fresh session must be able to continue from this file alone. Keep it to 60 lines; move finished entries to `docs/archive/handoff-YYYY-MM.md`.

## Phase

Repo set-up (bootstrap tasks 1 to 6) and Automata M0 merged as PR #1 (Morgan approved 2026-11-29). Automata D-01 (language) is open: Morgan asked for a comparison of the options before deciding. Projects 01 and 03 have not started.

## Plan map

Shown at the start of a session and when asking the owner to approve a PR or a merge (WS-08). One line per step, marked done ✔, now ▶ or later ○.

- ✔ Set-up: layout, charters, README, AGENTS/CLAUDE, traceability, decision stubs, shared rules `v5.3.0`, CI (PR #1).
- ▶ Automata M0: math core, 22 tests, worked example merged (PR #1). D-01 language comparison in progress.
- ○ Automata M1: printable template (AUT-FR-023), P1 built by hand, D-03. Fresh session after approval.
- ○ Automata M2 to M4 per charter.
- ○ PLC Process Bench M0 and Garden Sonification M0: when Morgan directs.

## Just done

- 2026-11-29 Set-up and Automata M0 on [PR #1](https://github.com/DdraigFawr13/Project-Hephaestus/pull/1), branch `claude/project-thread-ult1o3`. Worked example: `projects/02-automata/docs/log/2026-11-29-m0-worked-example.md`.

## Next

1. Morgan answers the D-01 language comparison form; record the decision in `projects/02-automata/docs/decisions/D-01-language-and-stack.md`.
2. Then start Automata M1 in a fresh session (port M0 first if D-01 picks another language).

## Open questions

- Automata D-01 language and stack: recommended (a) TypeScript. See `projects/02-automata/docs/decisions/D-01-language-and-stack.md`.
- Automata worked example: the charter gives no tip radius. Reported for 0 mm and 3 mm (a 6 mm dowel pin); D-03 sets the default.
- Bootstrap task 5: issues #2 to #16 are one per milestone (15), with a checkbox per acceptance criterion and labels for project and `M0` to `M4`. The session tools cannot create GitHub milestone objects; Morgan can add them in the app. Split into one issue per criterion only if Morgan wants.

## Decisions since the last plan update

- 2026-11-29 D-001 to D-003 in `docs/DECISIONS.md` Accepted with PR #1 (Morgan "I approve the initial pr").
