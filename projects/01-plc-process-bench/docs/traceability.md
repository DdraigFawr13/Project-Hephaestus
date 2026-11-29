# Traceability: Project Charter 01: PLC Process Bench

One row per requirement in `CHARTER.md`. A requirement closes only with evidence: an automated test, a recorded measurement, or a dated inspection note with a photo. Update the row in the same change that adds the evidence.

| ID | Requirement | Verification method | Evidence | Status |
|---|---|---|---|---|
| PPB-FR-001 | The harness shall accept a task ID and a model ID and return a result record in JSON. |  |  | Open |
| PPB-FR-002 | Each task shall consist of a natural-language specification, a typed I/O table, a numbered list of requirements written as "shall" statements, a plant model, a scenario set, and a reference solution. |  |  | Open |
| PPB-FR-003 | The harness shall extract Structured Text from the model response, compile it, and record compile success or the compiler diagnostic. |  |  | Open |
| PPB-FR-004 | The harness shall execute compiled programs in a scan loop of read inputs, execute, write outputs, with a fixed simulated cycle time of 10 ms. |  |  | Open |
| PPB-FR-005 | Timers and time-dependent function blocks shall run on simulated time, not wall-clock time. |  |  | Open |
| PPB-FR-006 | Each plant model shall expose `reset(seed)`, `step(dt, outputs) -> inputs`, and `state()`. |  |  | Open |
| PPB-FR-007 | Each task requirement shall map to at least 1 check, either a scenario assertion or an invariant evaluated every scan. |  |  | Open |
| PPB-FR-008 | The harness shall report, per run: compile result, per-requirement pass or fail, task success, and count of safety-invariant violations. |  |  | Open |
| PPB-FR-009 | The harness shall generate a traceability matrix (requirement ID, check ID, result, evidence pointer) for every run. |  |  | Open |
| PPB-FR-010 | The harness shall run each model-task pair for a configurable number of trials, with a default of 5, and report the mean and a 95% Wilson confidence interval. |  |  | Open |
| PPB-FR-011 | The harness shall produce a leaderboard in Markdown and a machine-readable results file. |  |  | Open |
| PPB-FR-012 | Every reference solution shall pass 100% of its task checks in continuous integration. |  |  | Open |
| PPB-FR-020 | The v1.0 task set shall contain the categories and counts below. |  |  | Open |
| PPB-FR-021 | Each task shall have a difficulty tier (Easy, Medium, Hard) defined by the number of interacting requirements. |  |  | Open |
| PPB-FR-022 | The task set shall have a public development split and a private test split with parameter variants, to limit training-data contamination. |  |  | Open |
| PPB-NFR-001 | A full run of one task for one trial shall complete simulation in under 60 s on a laptop. |  |  | Open |
| PPB-NFR-002 | All dependencies shall be pinned, and the environment shall build from one command. |  |  | Open |
| PPB-NFR-003 | Model IDs, sampling parameters, prompt text, and harness version shall be recorded in every result record. |  |  | Open |
| PPB-NFR-004 | Result metrics shall include success rate and safety violation rate defined compatibly with PLCWorld, to allow side-by-side reading. |  |  | Open |
| PPB-SR-001 | The repository and every generated artifact shall carry a notice that code is unvalidated and shall not be used on real equipment. |  |  | Open |
| PPB-SR-002 | Tasks, plant models, and reference solutions shall be self-written from public standards and general practice. No employer or client material shall be used. |  |  | Open |
| PPB-SR-003 | The owner shall confirm the employer's outside-activity and intellectual-property policy before the repository is made public. |  |  | Open |
| PPB-SR-004 | API credentials shall be supplied by environment variable and shall never be committed. |  |  | Open |
| PPB-SR-005 | Task text shall paraphrase standards and shall not reproduce copyrighted standard text. |  |  | Open |
