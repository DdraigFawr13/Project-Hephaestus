# Project Lab: Repository Bootstrap

| Field | Value |
|---|---|
| Document | 00-REPO-BOOTSTRAP |
| Version | 0.1 (draft for review) |
| Date | 2026-11-28 |
| Owner | Morgan |
| Purpose | Instructions for a Claude Code session to create one GitHub repository that holds all project data for three chartered projects |

## 1. Assumptions

- **A-01:** One monorepo holds all three projects. Each charter is self-contained, so a project can later be split out with `git subtree split` without rewriting it.
- **A-02:** The repository starts **private**. Publication of any project is a separate decision recorded in that project's decision log.
- **A-03:** Working repository name is `project-lab`. The owner may rename it before creation.
- **A-04:** All work is personal, done on personal equipment and personal time, using public or self-written material only.

## 2. Repository layout

```
project-lab/
├── README.md                     # Index of projects, status table, links to charters
├── CLAUDE.md                     # Conventions for Claude Code sessions (section 4)
├── .gitignore                    # Python, Node, OS files, secrets, large media
├── .github/
│   ├── ISSUE_TEMPLATE/           # task.md, decision.md, defect.md
│   └── workflows/                # One CI workflow per project, path-filtered
├── projects/
│   ├── 01-plc-process-bench/
│   │   ├── CHARTER.md
│   │   ├── docs/
│   │   │   ├── decisions/        # One file per decision: D-xx-title.md
│   │   │   ├── traceability.md   # Requirement -> verification evidence
│   │   │   └── log/              # Dated work-log entries
│   │   └── (source tree per charter section 7)
│   ├── 02-automata/
│   │   └── (same pattern)
│   └── 03-garden-sonification/
│       └── (same pattern)
└── shared/                       # Cross-project notes, templates, media conventions
```

## 3. Bootstrap tasks for the first Claude Code session

The session **shall** perform these tasks in order and stop for owner review after task 6.

1. Create the private repository `project-lab` and the layout in section 2.
2. Copy each charter into its project folder as `CHARTER.md`, unchanged.
3. Write the root `README.md` with a status table: project, current milestone, next action, link to charter.
4. Write `CLAUDE.md` from section 4.
5. For each charter, create one GitHub milestone per charter milestone (M0 to M4) and one issue per acceptance criterion, labeled with the project name.
6. For each charter, create `docs/traceability.md` with one row per requirement ID and empty verification columns, and one stub file per open decision in `docs/decisions/`.
7. After owner review, begin milestone M0 of project 01, project 02, or project 03 as directed.

## 4. Content for CLAUDE.md

- **Scope discipline:** Work on one project folder per session unless told otherwise. Do not modify a `CHARTER.md` without an explicit instruction. Propose charter changes as a diff in the pull request description.
- **Requirements:** Every requirement has an ID (`XXX-FR-nnn`, `XXX-NFR-nnn`, `XXX-SR-nnn`). Every code change that implements or verifies a requirement **shall** cite the ID in the commit message or pull request and update `docs/traceability.md`.
- **Decisions:** A choice between alternatives is recorded in `docs/decisions/` with context, options, tradeoffs, the decision, and the date. Options are laid out before the recommendation.
- **Verification:** A requirement is closed only with evidence: an automated test, a recorded measurement, or a dated inspection note with a photo.
- **Secrets:** API keys and credentials live in environment variables or an untracked `.env` file. They **shall never** be committed.
- **Confidentiality:** No employer or client code, drawings, specifications, names, or data **shall** enter the repository.
- **Media:** Photos and video over 5 MB go in Git LFS or an external store, with a link in the work log.
- **Writing style for docs:** Answer first, bullets over prose, headers, no contractions, specification language ("shall") for requirements, precise numbers with units, cited standard clauses where a standard is invoked.
- **Safety:** Each project charter has a safety section. A session **shall not** propose a build step that conflicts with it.

## 5. Kickoff prompt

Paste this into a new Claude Code session with the four Markdown files attached or present in the working directory:

> Read `00-REPO-BOOTSTRAP.md` and the three charter files. Create the `project-lab` repository as specified in section 3, tasks 1 through 6, then stop and summarize what was created and which open decisions need my input first.

## 6. Charter index

| # | File | Project | First milestone |
|---|---|---|---|
| 01 | `01-CHARTER-plc-process-bench.md` | Benchmark for LLM-generated IEC 61131-3 process and regulated-industry control logic | Prior-art review and toolchain decision |
| 02 | `02-CHARTER-automata.md` | Cam design software plus wooden automata built from its output | Cam mathematics library with unit tests, and one hand-cut piece |
| 03 | `03-CHARTER-garden-sonification.md` | Garden sensor data mapped to generative sound | Two sensors driving a synthesizer on the bench |
