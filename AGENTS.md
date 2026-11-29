# Agent instructions: Project Hephaestus

Private monorepo for Morgan's three personal projects, each chartered in `projects/<nn-name>/CHARTER.md`. Repo layout and set-up tasks: `docs/source/00-REPO-BOOTSTRAP.md` (copied from the project's Drive folder).

Shared rules come from AI-Master-Instructions and load through CLAUDE.md (`.claude/master/RULES.md`). This file holds only what is specific to this repo. Keep it under 80 lines.

## Read first

1. `docs/HANDOFF.md`: current state and next step for every project.
2. `docs/DECISIONS.md`: repo-wide settled rules. Project decisions live in `projects/<nn>/docs/decisions/D-xx-*.md`.
3. `docs/LESSONS.md`: entries for the area you are about to work in.
4. The `CHARTER.md` of the project you work on: requirements (section 4 or 5), milestones, first-session tasks.

## Local checks (run before pushing)

- Every push: `node .claude/master/sync.mjs --check`.
- Automata (`projects/02-automata/camwright`): `npm ci && npm run check` (typecheck and unit tests, under 10 s; measured 0.4 s of tests on 2026-11-29). Also `node ../../../.claude/skills/test-design/scripts/test-traps.mjs` from that folder. After changing core or `designs/p1.json`, run `npm run p1` to regenerate `pieces/p1/`.
- Automata milestone check (once per milestone, not in CI, D-01): `python3 projects/02-automata/checks/m1_check.py`.

## What CI runs

- **Repo** (`repo.yml`): the master drift check, on every PR update and `main` push.
- **Automata** (`automata.yml`): typecheck and tests, only when `projects/02-automata/**` changes.
- Each project gets its own path-filtered workflow when it gets code. Draft PRs skip CI (CI-06).

## Project rules

From `docs/source/00-REPO-BOOTSTRAP.md` section 4. They bind every agent here.

- **Scope:** work on one project folder per session unless told otherwise.
- **Charters:** never modify a `CHARTER.md` without an explicit instruction. Propose charter changes as a diff in the PR description.
- **Requirements:** every requirement has an ID (`XXX-FR-nnn`, `XXX-NFR-nnn`, `XXX-SR-nnn`). A change that implements or verifies one cites the ID in the commit message or PR and updates that project's `docs/traceability.md`.
- **Decisions:** a choice between alternatives goes in the project's `docs/decisions/D-xx-title.md` with context, options, tradeoffs, the decision and the date. Lay out options before the recommendation. Mark it Proposed until Morgan approves.
- **Verification:** close a requirement only with evidence: an automated test, a recorded measurement, or a dated inspection note with a photo.
- **Secrets:** API keys and credentials live in environment variables or an untracked `.env`. Never commit them.
- **Confidentiality:** no employer or client code, drawings, specifications, names or data enter the repo.
- **Media:** photos and video over 5 MB go in Git LFS or an external store, with a link in the work log.
- **Doc style:** answer first, bullets over prose, headers, no contractions, "shall" for requirements, numbers with units, cited standard clauses where a standard is invoked.
- **Safety:** each charter has a safety section. Never propose a build step that conflicts with it.
- **Work logs:** one dated file per entry in `projects/<nn>/docs/log/YYYY-MM-DD-topic.md`.

## Overrides

Master rules this repo deliberately changes. Each line names the rule id and the reason; the same entry is in `.ai-master.json` "overrides".

- None.
