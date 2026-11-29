# Project Charter 01: PLC Process Bench

| Field | Value |
|---|---|
| Document | 01-CHARTER-plc-process-bench |
| Version | 0.1 (draft for review) |
| Date | 2026-11-28 |
| Owner | Morgan |
| Working title | `plc-process-bench` |
| Requirement prefix | `PPB` |
| Shortlist reference | B7 (rank 1 of 26) |

## 1. Summary

An open benchmark that measures how well language models write IEC 61131-3 Structured Text for **process and regulated-industry control tasks**: alarm handling, batch phases, unit mode and state models, analog loops, and interlocks. Generated code is compiled, executed scan by scan against a simulated plant, and scored per numbered requirement, producing a traceability matrix for every run.

## 2. Prior art and positioning

The original shortlist entry assumed no established benchmark of this kind. That assumption is **no longer correct** and the scope below is adjusted for it.

| Work | What it covers | Gap this project addresses |
|---|---|---|
| LLM4PLC (2024) | LLM-augmented ST generation workflow with design-level verification | Not a closed-loop plant benchmark |
| Agents4PLC (2024) | Multi-agent ST generation with code-level formal verification and a benchmark | Verification is formal and code-level, not closed-loop against a plant model (to be confirmed in M0) |
| AutoPLC (2024) | Vendor-aware ST generation | Generation method, not a process-control benchmark |
| PLCWorld (arXiv 2610.02982, October 2026) | 100 tasks, 473 task-condition cases, ST executed in PLC scans against a simulated plant. Suites: Motion Control and Material Handling. Metrics: Task Success and Safety Violation rate | Does not cover alarm management, batch control, state-model compliance, analog loops, or regulated-industry traceability |

**Positioning:** this project does not compete with PLCWorld on discrete motion and handling. It covers the process and regulated-industry half that PLCWorld leaves out, and it reports metrics that are comparable with PLCWorld's (success rate and safety violation rate) plus per-requirement traceability.

## 3. Objectives and success criteria

| ID | Objective | Measure |
|---|---|---|
| O-1 | A reproducible harness | The same model, task, and seed produce the same score on two machines |
| O-2 | A task set specific to process and regulated control | 24 tasks across 5 categories at v1.0 |
| O-3 | Requirement-level scoring | Every task requirement maps to at least 1 automated check, and every run emits a traceability matrix |
| O-4 | A published result | Results for at least 4 models, a technical report of 8 to 10 pages, and a public repository |
| O-5 | A reusable core | The plant-model interface is reused by later projects (P&ID twin, HMI generator) without modification |

## 4. Scope

**In scope**
- Structured Text only, within a documented language profile.
- Single-controller tasks with a fixed scan cycle.
- Python plant models with deterministic stepping.
- Direct generation (one prompt, one answer) as the baseline condition.

**Out of scope for v1.0**
- Ladder Diagram, Function Block Diagram, and Sequential Function Chart.
- Vendor dialects and vendor libraries.
- Agentic or multi-turn repair loops (candidate for v1.1).
- Hardware-in-the-loop execution.
- Any claim that passing code is fit for real equipment.

## 5. Requirements

### 5.1 Functional

- **PPB-FR-001:** The harness **shall** accept a task ID and a model ID and return a result record in JSON.
- **PPB-FR-002:** Each task **shall** consist of a natural-language specification, a typed I/O table, a numbered list of requirements written as "shall" statements, a plant model, a scenario set, and a reference solution.
- **PPB-FR-003:** The harness **shall** extract Structured Text from the model response, compile it, and record compile success or the compiler diagnostic.
- **PPB-FR-004:** The harness **shall** execute compiled programs in a scan loop of read inputs, execute, write outputs, with a fixed simulated cycle time of 10 ms.
- **PPB-FR-005:** Timers and time-dependent function blocks **shall** run on simulated time, not wall-clock time.
- **PPB-FR-006:** Each plant model **shall** expose `reset(seed)`, `step(dt, outputs) -> inputs`, and `state()`.
- **PPB-FR-007:** Each task requirement **shall** map to at least 1 check, either a scenario assertion or an invariant evaluated every scan.
- **PPB-FR-008:** The harness **shall** report, per run: compile result, per-requirement pass or fail, task success, and count of safety-invariant violations.
- **PPB-FR-009:** The harness **shall** generate a traceability matrix (requirement ID, check ID, result, evidence pointer) for every run.
- **PPB-FR-010:** The harness **shall** run each model-task pair for a configurable number of trials, with a default of 5, and report the mean and a 95% Wilson confidence interval.
- **PPB-FR-011:** The harness **shall** produce a leaderboard in Markdown and a machine-readable results file.
- **PPB-FR-012:** Every reference solution **shall** pass 100% of its task checks in continuous integration.

### 5.2 Task content

- **PPB-FR-020:** The v1.0 task set **shall** contain the categories and counts below.

| Category | Count | Basis | Example tasks |
|---|---|---|---|
| A. Alarm handling | 6 | ANSI/ISA-18.2 | Deadband, on-delay and off-delay, latching with acknowledge, shelving with timeout, first-out, state-based suppression |
| B. Batch phases | 5 | ANSI/ISA-88.01 procedural state model | Phase logic with hold, restart, stop, and abort transitions |
| C. Unit mode and state | 4 | ANSI/ISA-TR88.00.02 (PackML) | State machine compliance, mode change rules, stop and abort handling |
| D. Analog control | 5 | Common process practice | PID with anti-windup, bumpless transfer, cascade, ratio, split range |
| E. Interlocks and permissives | 4 | Common process practice | Permissive chain, first-out trip, timed bypass, 2oo3 voting |

- **PPB-FR-021:** Each task **shall** have a difficulty tier (Easy, Medium, Hard) defined by the number of interacting requirements.
- **PPB-FR-022:** The task set **shall** have a public development split and a private test split with parameter variants, to limit training-data contamination.

### 5.3 Non-functional

- **PPB-NFR-001:** A full run of one task for one trial **shall** complete simulation in under 60 s on a laptop.
- **PPB-NFR-002:** All dependencies **shall** be pinned, and the environment **shall** build from one command.
- **PPB-NFR-003:** Model IDs, sampling parameters, prompt text, and harness version **shall** be recorded in every result record.
- **PPB-NFR-004:** Result metrics **shall** include success rate and safety violation rate defined compatibly with PLCWorld, to allow side-by-side reading.

### 5.4 Safety and compliance

- **PPB-SR-001:** The repository and every generated artifact **shall** carry a notice that code is unvalidated and **shall not** be used on real equipment.
- **PPB-SR-002:** Tasks, plant models, and reference solutions **shall** be self-written from public standards and general practice. No employer or client material **shall** be used.
- **PPB-SR-003:** The owner **shall** confirm the employer's outside-activity and intellectual-property policy before the repository is made public.
- **PPB-SR-004:** API credentials **shall** be supplied by environment variable and **shall never** be committed.
- **PPB-SR-005:** Task text **shall** paraphrase standards and **shall not** reproduce copyrighted standard text.

## 6. Technical approach

```
task spec ──> prompt builder ──> model API ──> ST extractor ──> compiler
                                                                  │
            traceability matrix <── checker <── scan loop <───────┘
                                       ▲            │ outputs
                                       │ inputs     ▼
                                       └──── plant model (Python)
```

- **Scan loop:** the compiled program and the plant exchange I/O once per 10 ms simulated cycle. This is the same structure as a soft PLC against a simulator on a test bench.
- **Checks:** scenario assertions test sequences ("level reaches 80% within 120 s"). Invariants test properties every scan ("the pump output shall be FALSE while low-level is TRUE").
- **Regulated-industry element:** the per-run traceability matrix is the same artifact an OQ protocol produces under GAMP 5, generated automatically.

## 7. Repository structure

```
projects/01-plc-process-bench/
├── CHARTER.md
├── docs/{decisions,log,traceability.md,report/}
├── ppb/                 # harness: cli, prompt, extract, compile, runtime, check, report
├── tasks/<task-id>/     # task.yaml, spec.md, plant.py, checks.py, reference.st
├── results/             # result records and leaderboard
└── tests/               # harness unit tests and reference-solution tests
```

## 8. Open decisions

| ID | Decision | Options | Due |
|---|---|---|---|
| D-01 | Relationship to PLCWorld | (a) Standalone harness. (b) Build tasks on the PLCWorld environment if its license and interfaces allow. (c) Standalone, with an export adapter | M0 |
| D-02 | ST toolchain | Candidates: MATIEC, RuSTy, STruC++, or the PLCWorld runtime. Criteria: timer handling on simulated time, standard function block coverage, license, maintenance status | M0 |
| D-03 | Licenses | Proposed: Apache-2.0 for code, CC BY 4.0 for tasks | M0 |
| D-04 | Models for the first results table | At least 3, from at least 2 providers | M2 |
| D-05 | Public release | Private until SR-003 is closed | M4 |

## 9. Milestones

| ID | Name | Acceptance criteria | Estimate |
|---|---|---|---|
| M0 | Prior art and toolchain | Written review of the four works in section 2. D-01, D-02, D-03 decided and recorded. One "hello" ST program with a TON timer compiled and stepped on simulated time | 1 weekend |
| M1 | Walking skeleton | One task (A: alarm with deadband and on-delay) runs end to end with its reference solution. FR-001 through FR-009 demonstrated on that task | 1 weekend |
| M2 | Version 0.1 | 3 tasks (one each from A, B, E). 3 models, 5 trials each. Leaderboard generated. FR-010, FR-011 closed | 1 to 2 weekends |
| M3 | Version 0.5 | 12 tasks. Continuous integration runs all reference solutions. Difficulty tiers assigned. Private split created | 4 to 6 weekends |
| M4 | Version 1.0 | 24 tasks. 4 or more models. Technical report complete. SR-003 closed. Public release decision recorded | 4 to 6 weekends |

## 10. Budget

| Item | Estimate |
|---|---|
| Model API usage through M2 | US$20 to 50 |
| Model API usage through M4 | US$100 to 300, dependent on model prices and trial count |
| Tooling | US$0 (open-source toolchain) |

Estimates are for planning. Actual cost **shall** be tracked in `docs/log/`.

## 11. Risks

| Risk | Effect | Mitigation |
|---|---|---|
| Overlap with PLCWorld grows | Reduced novelty | Hold the process and regulated-industry focus. Revisit D-01 at each milestone |
| Open-source compiler deviates from commercial runtimes, especially timers | Scores reflect the toolchain, not the model | Documented language profile, timer conformance tests in M0, reference solutions as the oracle |
| Tasks saturate quickly | Benchmark stops discriminating | Hard tier built from interacting requirements. Private split |
| Task authoring takes longer than the harness | Schedule slip | Task template and generator scripts in M2 |
| Model output formats vary | Extraction failures counted as model failures | Extraction tested separately and reported as its own metric |

## 12. Definition of done

- Every requirement in section 5 has evidence in `docs/traceability.md`.
- Every open decision in section 8 has a decision file.
- The report states limitations, including simulator fidelity and language-profile limits.

## 13. First-session tasks for Claude Code

1. Create the project folder structure in section 7.
2. Create decision stubs D-01 through D-05 with the options listed.
3. Draft the M0 prior-art review from the primary sources, with links, and list what could not be verified.
4. Build a toolchain comparison table for D-02 by installing each candidate and running one TON timer test on simulated time. Record results and failures.
5. Stop for owner review before M1.
