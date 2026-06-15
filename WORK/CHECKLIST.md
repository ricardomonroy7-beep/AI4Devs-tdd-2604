# CHECKLIST — TDD unit-test suite for `addCandidate`

Orchestrator: Opus 4.8. Executable activities delegated to Haiku 4.5 subagents.
A box is only marked ✅ after the real command/test was actually run in this session.

| #  | Activity                                            | Agent          | Status | Evidence / Notes |
|----|-----------------------------------------------------|----------------|--------|------------------|
| 1  | Sandbox `/WORK` + CHECKLIST.md + agents-log.md      | Opus           | ✅     | Files created by orchestrator. |
| 2  | Audit (read package.json, jest.config, SUT, README) | Haiku          | ✅     | agentId a0456ba29e4140061; summary in agents-log.md. Nothing to install. |
| 3  | Write suite → `backend/src/tests/tests-RMA.test.ts` | Haiku + Opus   | ✅     | agentId a5ba187d40bbf5633; 41 tests, 3 groups. Opus fixed 1 TS2790 (`delete` on required prop). NOT yet run. |
| 4  | GREEN — `cd backend && npm test` (all pass)         | Haiku          | ✅     | 44 passed, 2 suites. 2 test-only fixes (TS2554 arg; ES5 instanceof via setPrototypeOf). |
| 5  | REFACTOR — consolidate with it.each, re-run green   | Haiku          | ✅     | agentId a505f30e75c49919e; `makeRes()` helper extracted; 44 passed. |
| 6  | Mutation test (break function) under `/WORK`        | Haiku          | ✅     | RED: 22 failed (exactly Group 2 validation), Groups 1&3 green. Fix: isolatedModules. |
| 7a | Deliverable: `backend/src/tests/tests-RMA.test.ts`  | Opus           | ✅     | 42 cases, green. |
| 7b | Deliverable: `README_TEST.md` (root)                | Opus           | ✅     | Auditable doc written. |
| 7c | Deliverable: `PROMPTS_RMA.md` (root)                | Opus           | ✅     | PROMPT 1 + META PROMPT 1 + PROMPT 2 + METAPROMPT 2. |
| 7d | Edit `.gitignore` → only the deliverables shown     | Opus           | ✅     | Untracked = 5 deliverables (suite, README_TEST, PROMPTS_RMA, CHECKLIST, agents-log); break-check stays ignored. |
| 8  | Security inspection of files to be committed        | Opus           | ✅     | Added docs are clean; HIGH: tracked `.env` holds real DB creds (pre-existing). See agents-log. |

## Gates (orchestrator waits for explicit "ok")
- **Gate A** — suite written → run it.
- **Gate B** — GREEN + REFACTOR → mutation test.
- **Gate C** — mutation test → closing deliverables + .gitignore.
