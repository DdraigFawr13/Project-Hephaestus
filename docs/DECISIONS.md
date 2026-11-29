# Decisions

Repo-wide settled rules. Project decisions live in `projects/<nn>/docs/decisions/`. Not a changelog: an entry stays while the rule is in force. Mark ideas Proposed until the owner approves them; mark retired entries SUPERSEDED with a pointer, never delete them.

## D-001 The repository is Project-Hephaestus, not project-lab

- **Status:** Accepted (2026-11-29, Morgan approved PR #1)
- **Decision:** The monorepo described in `docs/source/00-REPO-BOOTSTRAP.md` as `project-lab` is `DdraigFawr13/Project-Hephaestus`, private.
- **Why:** The bootstrap spec allows a rename before creation (A-03); Morgan created and named this repo for the work.

## D-002 Spec conventions live in AGENTS.md; CLAUDE.md only imports

- **Status:** Accepted (2026-11-29, Morgan approved PR #1)
- **Decision:** The CLAUDE.md content from bootstrap section 4 is in `AGENTS.md` "Project rules". `CLAUDE.md` holds only `@AGENTS.md` and `@.claude/master/RULES.md`.
- **Why:** AI-Master-Instructions requires CLAUDE.md to be exactly its template, and AGENTS.md is also read by other agents. The content is unchanged.

## D-003 Shared rules: core, node-web and web-app layers at v5.3.0

- **Status:** Accepted (2026-11-29, Morgan approved PR #1)
- **Decision:** `.ai-master.json` selects `core`, `stacks/node-web` (camwright is TypeScript on Node) and `project-types/web-app` (camwright is a browser tool).
- **Why:** These fit the first project with code. Projects 01 and 03 are Python and hardware; revisit the layers when they get code.
