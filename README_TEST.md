# README_TEST — Unit test suite for `addCandidate`

Auditable documentation for the Jest unit-test suite that covers the
"insert a candidate received via API from multiple sources" feature of the LTI/ATS backend.

- **Suite file:** [backend/src/tests/tests-RMA.test.ts](backend/src/tests/tests-RMA.test.ts)
- **Runner:** Jest 29 + ts-jest 29 (already installed; nothing new added)
- **Result:** GREEN — `Test Suites: 2 passed`, `Tests: 44 passed, 44 total`
  (42 cases from this suite + 2 from the pre-existing smoke test `src/__tests__/setup.test.ts`).
- **Deliverables (tracked):** the suite, this `README_TEST.md`, `PROMPTS_RMA.md`, and the
  orchestration audit trail [WORK/CHECKLIST.md](WORK/CHECKLIST.md) + [WORK/agents-log.md](WORK/agents-log.md).

---

## 1. Purpose

Prove, with fast and isolated unit tests, that a candidate sent to the API is **received**,
**validated**, and **persisted** correctly — and that invalid input is rejected **before** it
reaches the database. Tests run with NO real database: the only mocked boundary is `@prisma/client`.

No production code was written or modified. This activity only created tests and closing docs.

## 2. Function under test and its chain

`addCandidate(candidateData)` in [backend/src/application/services/candidateService.ts](backend/src/application/services/candidateService.ts):

1. `validateCandidateData(candidateData)` — [validator.ts](backend/src/application/validator.ts); throws on invalid input.
   The service re-wraps it as `throw new Error(error)`, so the propagated `.message` is prefixed
   (e.g. `"Error: Invalid name"`). → assertions use **substring** matching.
2. `new Candidate(candidateData).save()` → `prisma.candidate.create` — [Candidate.ts](backend/src/domain/models/Candidate.ts).
   Maps `Prisma.PrismaClientInitializationError` to a Spanish connection message via `instanceof`.
3. For each `educations[]` → `new Education(e)`, set `candidateId`, `save()` → `prisma.education.create`.
4. For each `workExperiences[]` → `prisma.workExperience.create`.
5. If `cv` (and `Object.keys(cv).length > 0`) → `new Resume(cv)`, set `candidateId`, `save()` → `prisma.resume.create`.
6. `catch`: `error.code === 'P2002'` → throws `'The email already exists in the database'`; otherwise re-throws.

API layer: `addCandidateController(req, res)` — [candidateController.ts](backend/src/presentation/controllers/candidateController.ts):
takes `req.body`, awaits `addCandidate`, replies `201 { message, data }`, or `400 { message: 'Error adding candidate', error }`.

## 3. Mocking strategy (and why)

The 4 domain models each do `const prisma = new PrismaClient()` at module load, so the **single boundary
to mock is `@prisma/client`**. Everything else (service, validator, models, controller) runs for real.

```ts
jest.mock('@prisma/client', () => {
  class PrismaClientInitializationError extends Error {
    constructor(message?: string, ..._rest: any[]) {
      super(message);
      Object.setPrototypeOf(this, PrismaClientInitializationError.prototype); // ES5 instanceof fix
    }
  }
  return {
    PrismaClient: jest.fn(() => ({
      candidate: { create: mockCandidateCreate, update: jest.fn(), findUnique: jest.fn() },
      education: { create: mockEducationCreate },
      workExperience: { create: mockWorkExperienceCreate },
      resume: { create: mockResumeCreate },
    })),
    Prisma: { PrismaClientInitializationError },
  };
});
```

Why these details:
- **`mock`-prefixed variables**: Jest hoists `jest.mock` above the imports; only `mock*` names may be
  referenced inside the factory.
- **`PrismaClientInitializationError` is a real class**: `Candidate.save()` does `instanceof`.
  Because `tsconfig` targets **ES5**, extending built-in `Error` breaks `instanceof`; the explicit
  `Object.setPrototypeOf(...)` restores the prototype chain so the check works.
- **`jest.spyOn(candidateService, 'addCandidate')`** is used only in Group 1 (with `mockRestore()` in
  `afterEach`) so the controller is tested in isolation without breaking Groups 2 & 3.

## 4. The three groups (what each one contributes)

| Group | Layer / contribution | Cases |
|-------|----------------------|-------|
| **Group 1 — Reception (API layer)** | The controller receives the request and routes it: 201 on success, 400 on error, and delegates `req.body` whole to the service ("multiple sources": any origin sending the body is processed the same). | 4 |
| **Group 2 — Data validation** | `addCandidate` rejects every invalid payload **and does not touch the DB** (`candidate.create` not called). Valid boundaries do NOT throw. | 29 |
| **Group 3 — Persistence (DB save)** | With Prisma mocked, the right `*.create` is called with the right `candidateId`; duplicate email and connection errors are mapped. | 9 |

## 5. Case table (name → scenario → expected result)

### Group 1 — Reception
| Test | Scenario | Expected |
|------|----------|----------|
| valid payload received via API | spy resolves a saved candidate | `201` + `{ message: 'Candidate added successfully', data: saved }` |
| service throws validation Error | spy rejects `new Error('Invalid name')` | `400` + `{ message: 'Error adding candidate', error: 'Invalid name' }` |
| unknown error (not Error) | spy rejects `'boom'` | `400` + `error: 'Unknown error'` |
| req.body delegated whole | any body object | `addCandidate` called with the exact `req.body` |

### Group 2 — Data validation (`it.each`)
| Test (invalid) | Scenario | Expected (substring) |
|------|----------|----------|
| firstName empty / 1-char / 101-char / digits | name rules | rejects `Invalid name` + DB untouched |
| lastName empty | name rules | rejects `Invalid name` + DB untouched |
| email without @ / without domain / empty | email regex | rejects `Invalid email` + DB untouched |
| phone not 6/7/9 / too short / too long | phone regex | rejects `Invalid phone` + DB untouched |
| address 101-char | length ≤ 100 | rejects `Invalid address` + DB untouched |
| education institution empty | required | rejects `Invalid institution` + DB untouched |
| education title empty | required | rejects `Invalid title` + DB untouched |
| education bad startDate | `YYYY-MM-DD` | rejects `Invalid date` + DB untouched |
| workExperience company / position empty | required | rejects `Invalid company` / `Invalid position` + DB untouched |
| workExperience description 201-char | length ≤ 200 | rejects `Invalid description` + DB untouched |
| workExperience bad startDate | `YYYY-MM-DD` | rejects `Invalid date` + DB untouched |
| cv missing filePath / missing fileType / filePath not string | both must be strings | rejects `Invalid CV data` + DB untouched |

| Test (valid boundary) | Scenario | Expected |
|------|----------|----------|
| firstName exactly 2 / exactly 100 chars | length limits | resolves; `candidate.create` called |
| phone `612345678` / `712345678` / `912345678` | starts 6/7/9, 9 digits | resolves; `candidate.create` called |
| phone absent / address absent | optional fields | resolves; `candidate.create` called |

### Group 3 — Persistence
| Test | Scenario | Expected |
|------|----------|----------|
| minimal valid candidate | only base fields | `candidate.create` with firstName/lastName/email; returns the created object |
| with two educations | `educations[2]` | `education.create` ×2, each with `candidateId` |
| with one workExperience | `workExperiences[1]` | `workExperience.create` with `candidateId` |
| with cv | `cv` object | `resume.create` with `candidateId` |
| full payload | educations + workExperiences + cv | all related `*.create` called; `candidate.create` once |
| no related data (absent) | base only | only `candidate.create` |
| no related data (empty) | `[]`, `[]`, `{}` | only `candidate.create` |
| duplicate email | `candidate.create` rejects `{ code: 'P2002' }` | throws `The email already exists in the database` |
| connection error | `candidate.create` rejects `PrismaClientInitializationError` | throws `No se pudo conectar con la base de datos...` |

## 6. How to run

All commands run from the `backend/` folder. On Windows, quote paths that contain spaces.

```bash
# Run the whole suite (this is the GREEN check):
cd backend && npm test

# Run with a coverage report (writes backend/coverage/, which is gitignored):
cd backend && npm run test:coverage
```

## 7. GREEN result

```
Test Suites: 2 passed, 2 total
Tests:       44 passed, 44 total
Snapshots:   0 total
PASS src/tests/tests-RMA.test.ts
PASS src/__tests__/setup.test.ts
```

Two issues surfaced while reaching GREEN — both fixed in the **test file only**, never in production:
1. `TS2554`: the real Prisma type requires `PrismaClientInitializationError(message, clientVersion)` →
   added a 2nd argument (the runtime mock ignores it).
2. ES5 `instanceof`: `class extends Error` under `target: es5` breaks `instanceof` → added
   `Object.setPrototypeOf(this, ...)` in the mock class constructor.

## 8. Mutation test ("break the function") — RED proof

To prove the suite actually detects regressions, a deliberately broken copy of the service (with the
`validateCandidateData(...)` call **removed**) was run against a copy of the suite. Harness lives in
`/WORK/break-check/` (gitignored); the real suite stays intact.

Command (from `backend/`):
```bash
npx jest --config "../WORK/break-check/jest.break.config.js"
```

Result — **RED, as intended**:
```
Test Suites: 1 failed, 1 total
Tests:       22 failed, 10 passed
```
- The **22 failures are exactly the Group 2 invalid-payload tests** — without validation, the broken
  service accepts and persists invalid data instead of rejecting it.
- Representative failure:
  ```
  ● Group 2 — Data validation › unit — workExperience company empty — rejects ...
      expect(received).rejects.toThrow()
      Received promise resolved instead of rejected
      Resolved to value: { email:'john.doe@example.com', firstName:'John', id:1, lastName:'Doe' }
  ```
- **Group 1 (Reception) and Group 3 (Persistence) stayed green** — they don't depend on validation, so
  the failures are specific and meaningful, not noise.

A config note: the mutation config uses `isolatedModules: true` (transpile-only) so ts-jest doesn't
type-resolve `@prisma/client` from outside `backend/`; runtime resolution + the mock still apply.

## 9. Conventions

- **AAA** — every test is split into Arrange / Act / Assert.
- **Naming** — `unit — scenario — expected result`.
- **`it.each`** — similar cases (invalid inputs, valid boundaries) are parametrized to avoid duplication.
- **Boundaries** — exact min/max (name 2 & 100 chars, phone prefixes 6/7/9, optional fields absent) are
  covered without over-testing.
- **Mock only what's needed** — only the DB boundary (`@prisma/client`) is mocked; the validator, models
  and controller run for real.
- **One behavior per test**; descriptive failure output via clear names and parametrized descriptions.
