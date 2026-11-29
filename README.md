# Project Hephaestus

Private monorepo for three personal projects. Each project is self-contained under `projects/` so it can later be split out with `git subtree split`. Set-up spec: [docs/source/00-REPO-BOOTSTRAP.md](docs/source/00-REPO-BOOTSTRAP.md).

## Status

| # | Project | Current milestone | Next action | Charter |
|---|---|---|---|---|
| 01 | PLC Process Bench: benchmark for LLM-written IEC 61131-3 process control logic | M0 Prior art and toolchain (not started) | Owner chooses when to start M0 | [CHARTER.md](projects/01-plc-process-bench/CHARTER.md) |
| 02 | Automata: `camwright` cam design tool plus three wooden automata | M0 Mathematics core (built, awaiting review) | Owner reviews M0 and decides D-01, then M1 | [CHARTER.md](projects/02-automata/CHARTER.md) |
| 03 | Garden Sonification: garden sensor data mapped to generative sound | M0 Bench proof (not started) | Owner chooses when to start | [CHARTER.md](projects/03-garden-sonification/CHARTER.md) |

## Layout

- `projects/<nn-name>/`: `CHARTER.md`, `docs/decisions/` (one file per decision), `docs/traceability.md` (requirement to evidence), `docs/log/` (dated work logs), and the source tree from the charter.
- `shared/`: cross-project notes, templates and media conventions.
- `docs/`: repo-wide handoff, decisions and lessons for AI sessions.
- `.claude/`, `.ai-master.*`: shared AI rules and tools synced from AI-Master-Instructions (`v5.3.0`). Never edit synced files by hand.

## Working here

Read [AGENTS.md](AGENTS.md). Run a project's checks from its folder, for example `cd projects/02-automata/camwright && npm ci && npm run check`.

No code in this repository is validated for real equipment. The automata checks are kinematic design aids, not a strength or safety analysis.
