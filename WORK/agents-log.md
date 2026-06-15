# Agents log — Haiku 4.5 subagent runs

Chronological log of which Haiku subagent ran which activity and the summarized result.
Maintained by the Opus orchestrator after reviewing each subagent's output.

---

## Activity 1 — Sandbox /WORK + checklist (Opus, orchestrator)
- Created `/WORK/CHECKLIST.md` and `/WORK/agents-log.md`.
- Orchestrator owns these two bookkeeping files; updated after every delegated activity.

---

## Activity 2 — Audit (Haiku 4.5, read-only) — agentId a0456ba29e4140061
Result: ✅ confirmed by orchestrator. Nothing to install.

- **Test scripts**: `test` = `jest`, `test:coverage` = `jest --coverage`.
- **Installed (devDependencies)**: jest ^29.7.0, ts-jest ^29.4.11, @types/jest ^29.5.14. No install needed.
- **jest.config.js**: preset `ts-jest`, testEnvironment `node`, testMatch `['**/*.test.ts','**/*.spec.ts']`, ignore `/node_modules/`,`/dist/`.
- **addCandidate flow**: validate → `Candidate.save()` (candidate.create) → loop educations (education.create) → loop workExperiences (workExperience.create) → cv (resume.create) → P2002 mapped to `'The email already exists in the database'`.
- **Validation messages (verbatim)**: name→`'Invalid name'`, email→`'Invalid email'`, phone→`'Invalid phone'`, address→`'Invalid address'`, institution→`'Invalid institution'`, title→`'Invalid title'`, startDate→`'Invalid date'`, endDate→`'Invalid end date'`, company→`'Invalid company'`, position→`'Invalid position'`, description→`'Invalid description'`, cv→`'Invalid CV data'`.
- **Controller**: success `201 { message:'Candidate added successfully', data }`; error `400 { message:'Error adding candidate', error: <message|'Unknown error'> }`.
- **Candidate.save()**: `PrismaClientInitializationError` → Spanish message `'No se pudo conectar con la base de datos. Por favor, asegúrese de que el servidor de base de datos esté en ejecución.'`.
- **README**: found at root — LTI Talent Tracking System, Express+TS+Prisma+PostgreSQL, `POST /candidates`.

**Orchestrator note (critical for the suite):** `addCandidate` re-wraps validation errors via `throw new Error(error)` ([candidateService.ts:11](../backend/src/application/services/candidateService.ts#L11)), so the thrown `.message` becomes `"Error: Invalid name"` etc. ⇒ assertions MUST use `rejects.toThrow('Invalid name')` (substring), never exact `.toBe`.

---

## Activity 3 — Write test suite (Haiku 4.5) — agentId a5ba187d40bbf5633
Result: ✅ drafted, reviewed and integrated by orchestrator.

- File written: `backend/src/tests/tests-RMA.test.ts` — 41 test cases across 3 describe groups.
- Mock strategy: `jest.mock('@prisma/client', ...)` only (DB boundary). `PrismaClientInitializationError` is a real class inside the factory (model uses `instanceof`). Mock fns are `mock`-prefixed for hoisting.
- Group 1 (Reception, 4 tests): controller via `jest.spyOn(candidateService,'addCandidate')` + `mockRestore()` in `afterEach`.
- Group 2 (Validation, ~29 tests): 22 invalid rows + 7 valid-boundary rows via `it.each`; each invalid asserts substring `toThrow` AND `candidate.create` not called.
- Group 3 (Persistence, 9 tests): create calls per entity with candidateId, full payload, empty/absent, P2002, connection-error mapping.

**Orchestrator review — 1 fix applied (test file only, no production code):**
- Haiku used `delete p.phone` / `delete p.address` on required props → TS2790 under `strict`. Changed builder to `const p: any = validBase()` so `delete` compiles. All other logic verified correct against the real code.
- Hoisting verified safe: ts-jest hoists only `jest.mock`; the `const mockX` declarations emit before the `require`s, and they are referenced lazily inside the `PrismaClient` arrow (runs at `new PrismaClient()`), by which point they are initialized.

---

## Activity 4 — GREEN run (Haiku 4.5) — agentIds ab36f8f29567956dd, ae18378a9da76fdf3, a1266b38d46a73f69
Result: ✅ GREEN after 2 orchestrator fixes to the TEST file (never production).

Run 1 (FAIL — compile): `TS2554` at the connection-error test — real Prisma `.d.ts` requires `PrismaClientInitializationError(message, clientVersion)` (types are not mocked, only runtime). Fix: pass a 2nd arg `'test-client-version'`.
Run 2 (FAIL — 1 of 44): connection-error test expected Spanish message, received `'db down'`. Root cause: `tsconfig target: es5` ⇒ `class extends Error` breaks `instanceof` (instance prototype becomes `Error.prototype`). Fix: add constructor with `Object.setPrototypeOf(this, PrismaClientInitializationError.prototype)`.
Run 3 (PASS): `Test Suites: 2 passed`, `Tests: 44 passed, 44 total`. Files: `PASS src/tests/tests-RMA.test.ts`, `PASS src/__tests__/setup.test.ts`.

---

## Activity 5 — REFACTOR (Haiku 4.5) — agentId a505f30e75c49919e
Result: ✅ done, still green.

- Extracted `makeRes()` helper inside Group 1 (removes 4× identical `res` mock duplication). No logic/assertions/tests changed. Groups 2 & 3 untouched.
- Re-ran: `Test Suites: 2 passed`, `Tests: 44 passed, 44 total`. Suite remains green after refactor.

---

## Activity 6 — Mutation test / "break the function" (Haiku 4.5) — agentIds a8679a0bf2cfbfec1, aadc871cf32f39eaa
Result: ✅ RED demonstrated (the desired outcome).

Harness in `/WORK/break-check/` (gitignored): `candidateService.broken.ts` (validation call removed), `tests-RMA.broken.test.ts` (suite copy re-pointed to the broken service), `jest.break.config.js`.
- Run 1 (CONFIG ERROR): `TS2307 Cannot find module '@prisma/client'` — ts-jest type-resolution walks up from /WORK and can't find backend's node_modules. Orchestrator fix: added `isolatedModules: true` to the ts-jest transform (transpile-only, skip type-check); runtime still resolves via `moduleDirectories` + mock.
- Run 2 (RED, as intended): `Test Suites: 1 failed`, `Tests: 22 failed, 10 passed`. The **22 failures are exactly the Group 2 invalid-payload tests**. Group 1 (Reception) and Group 3 (Persistence) stay green (validation-independent).
- Representative failure: `expect(received).rejects.toThrow()` → "Received promise resolved instead of rejected. Resolved to value: { email:'john.doe@example.com', firstName:'John', id:1, lastName:'Doe' }" — invalid data was accepted/persisted instead of rejected.
- Conclusion: the suite has genuine detection power (RED when the function is broken). Real suite (backend/src/tests) untouched and still green.

---

## Activity 7 — Closing deliverables (Opus, orchestrator)
Result: ✅ all created.

- 7a `backend/src/tests/tests-RMA.test.ts` — the green suite (42 cases).
- 7b `README_TEST.md` (root) — auditable: purpose, function chain, mocking strategy, the 3 groups, full case table, how to run, GREEN output, mutation RED summary, conventions.
- 7c `PROMPTS_RMA.md` (root) — verbatim PROMPT 1, META PROMPT 1, PROMPT 2, and the full METAPROMPT 2 at the end.
- 7d `.gitignore` — added a Module-7 block. Final `git status --porcelain` untracked entries are EXACTLY the 3 deliverables: `backend/src/tests/`, `README_TEST.md`, `PROMPTS_RMA.md`. Tracked+modified files (`.gitignore` itself, `backend/package.json`, `backend/tsconfig.json`) still show as `M` — `.gitignore` cannot hide tracked files (expected, reported, not forced).

**All 7 activities complete.** Real suite green (44 passed incl. smoke); mutation proves detection power (22 RED). No production code modified.

---

## Activity 8 — Security inspection + deliverable update (Opus, orchestrator)
Triggered by RMA after delivery: (a) inspect what will be committed for vulnerabilities; (b) add CHECKLIST.md and agents-log.md to the tracked deliverables.

Deliverable update:
- `.gitignore` rule changed from `/WORK/` to `/WORK/*` + `!/WORK/CHECKLIST.md` + `!/WORK/agents-log.md`.
- Exact files `git add .` would stage (untracked, not ignored): `PROMPTS_RMA.md`, `README_TEST.md`, `WORK/CHECKLIST.md`, `WORK/agents-log.md`, `backend/src/tests/tests-RMA.test.ts`. `/WORK/break-check/` (embeds absolute machine paths) stays ignored.

Security findings:
- **`.env` with DB credentials — recalibrated to LOW/INFO after verification.** `.env` was tracked and not ignored (`.gitignore` had `**/.env` commented out); holds `DB_USER`, `DB_PASSWORD`, `DATABASE_URL` (PostgreSQL). BUT the only commit `c3f2252 "Initial commit"` that contains it is already on `origin/main`, `origin/Solved_tdd_RMA` AND `upstream/main` (the LIDR-academy course template). So this is a **course-provided throwaway localhost Postgres dev credential, already public** — not a secret RMA introduced, and the pending deliverable commit does not increase its exposure. History rewrite would be futile (already on remotes). The secret value lives only in `.env`; `docker-compose.yml`/`schema.prisma` reference it via `${...}`/`env()`.
  - **Remediation applied (per RMA choice "untrack + .env.example"):** `git rm --cached .env` (local file kept), uncommented `**/.env` and added `!**/.env.example` in `.gitignore`, created `.env.example` with placeholders. This is good hygiene so any FUTURE real `.env` is never committed. No password rotation needed for this shared dev credential; if the project is ever pointed at a real DB, use a real secret (now protected).
- **LOW/INFO — added documents are clean.** The test file, package.json/tsconfig diffs (only version bumps + `test:coverage` + `allowSyntheticDefaultImports`), README_TEST.md, CHECKLIST.md, agents-log.md, PROMPTS_RMA.md contain no secrets, no PII (synthetic data only), no absolute machine paths. They describe backend internals already present in source → negligible incremental risk.
- **INFO — no path leak.** `git grep`-equivalent for the absolute repo path returns 0 hits in versioned files; the only file with it (`WORK/break-check/jest.break.config.js`) stays gitignored.
