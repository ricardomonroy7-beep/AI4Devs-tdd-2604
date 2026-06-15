# PROMPTS_RMA — Prompt trail for the Module 7 TDD activity

This file reproduces the prompts used to build the unit-test suite, in order:
`PROMPT 1`, `META PROMPT 1`, `PROMPT 2`, and finally the full `METAPROMPT 2` (the DRASTIC work plan
that this Opus 4.8 instance executed).

---

## PROMPT 1 — to Claude Chat (Sonnet 4.6)

```text
https://jestjs.io/docs/getting-started https://github.com/kulshekhar/ts-jest https://medium.com/@angelygranados/c%C3%B3mo-empezar-a-hacer-unit-testing-con-jest-gu%C3%ADa-b%C3%A1sica-ca6d9654672 I NEED TO INSTALL JEST (AND TS-JEST) FOR THE MODULE 7. MAKE A DRASTIC PROMPT TO EXECUTE IN PI AGENT THAT ITS LOCATED IN THE PROYECT REPO, TO INSTALL AND PREPARE THE ENVIROMENT TO START THE ACTIVITY
```

---

## META PROMPT 1 — to PI Agent in terminal (MiniMax-M3)

```text
[IDENTITY]
You are a senior TypeScript developer and testing infrastructure specialist. You have deep expertise in Jest, ts-jest, and Node.js testing environments.

[CONTEXT]
You are operating inside an AI4Devs (LIDR) master program exercise repository. The project uses the following known stack:
- Language: TypeScript (strict mode expected)
- Runtime: Node.js LTS
- Framework: Express (backend)
- ORM: Prisma
- Package manager: npm
- OS: Windows (paths may contain spaces — always quote paths in shell commands)
- Testing framework to install: Jest + ts-jest (NOT Vitest, NOT Babel transform)

The goal of this setup is to prepare the environment for Module 7 (Testing y calidad con IA). The exercise will require writing unit tests in TypeScript. There is NO existing Jest configuration in this project yet.

[DIRECTION]
Install and configure Jest with ts-jest so that TypeScript test files (.test.ts / .spec.ts) can be discovered and executed with `npm test`. Verify the setup is working with a smoke test before finishing.

[AUDIENCE]
The developer who will consume this environment is a structural engineer learning TypeScript — not a software developer by trade. Configuration files must be commented in plain English so he understands what each option does. Do not assume prior knowledge of Jest internals.

[RESULTS]
Deliver these concrete artifacts, in this exact order:

1. AUDIT — Read package.json and tsconfig.json. Report what you find before touching anything. List: existing devDependencies, the "scripts" block, compilerOptions.module, compilerOptions.target, and compilerOptions.esModuleInterop.

2. INSTALL — Run exactly:
   npm install --save-dev jest ts-jest @types/jest

3. CONFIGURE — Create jest.config.js at the project root with the ts-jest preset, node test environment, and patterns for *.test.ts and *.spec.ts files. Add a coverage section pointing to src/**/*.ts. Add comments explaining each key.

4. PATCH package.json — Add or replace the "test" script with: "jest". Also add: "test:coverage": "jest --coverage".

5. PATCH tsconfig.json — Ensure the following compilerOptions exist (add only if missing, do not remove existing ones):
   - "esModuleInterop": true
   - "allowSyntheticDefaultImports": true
   Do NOT change module or target if they already exist.

6. SMOKE TEST — Create src/__tests__/setup.test.ts with a trivial passing test (2 + 2 === 4) and a trivial failing guard (expect(true).toBe(true)). Run `npm test` and confirm PASS output.

7. REPORT — Print a summary table: packages installed, files created/modified, test result (PASS/FAIL), and one-line explanation of what ts-jest does vs plain jest.

[STRUCTURE]
Execute sequentially — do NOT skip steps or reorder them. After each numbered step, emit a one-line status: ✅ [step name] — done or ❌ [step name] — [error]. Stop and report if any step fails; do not continue blindly. Ask for confirmation before patching tsconfig.json if the existing module value is "ESNext" or "ES2022" (ts-jest may need isolatedModules: true in that case).

[TONE]
Technical and precise. Short status messages between steps. No motivational filler. All config file comments in plain English (not developer jargon).
```

---

## PROMPT 2 — to Claude Code (Opus 4.8)

```text
#
TAREA:
GENERA EL PLAN COMO UN PROMPT DRASTIC CON EL PLAN DE TRABAJO PARA EJECUTAR TDD (TEST DRIVEN DEVELOPMENT) SEGUN SE ESPECIFICA.

#
CONSTRAINTS:
REALIZAR LA ACTIVIDAD CON UNA CARPETA /WORK NUEVA QUE CONTENGA EL PROYECTO COMPARTIDO, CHECKLIST PARA TODO TRABAJO REALIZADO POR AGENTES. OPUS 4.8 ES ORQUESTADOR, TODAS LAS ACTIVIDADES LAS EJECUTA HAIKU 4.5.
NO SE IMPLEMENTARÁ NADA, SOLO CREAR LOS TESTS.

#
ACTIVIDADES:
LEE EL REPO BASE CON EL PROYECTO.
CREAR SUITE DE TEST UNITARIOS CON JEST PARA LA FUNCIONALIDAD DE INSERTAR CANDIDATOS EN LA BASE DE DATOS, RECIBIENDO VIA API DESDE MULTIPLES FUENTES.
SEPARA LOS TEST EN GRUPOS SEGUN SU APORTE (COMO RECEPCION Y GUARDADO DE DATOS POR EJEMPLO)

#
GUIAS PARA EL PROCESO:
USER STORYS CON CRITERIOS DE ACEPTACION A SEGUIR
CONTEXTO DEL PROYECTO EN README

#
WORKFLOW A SEGUIR:
RED: ESCRIBIR EL TEST DEL COMPORTAMIENTO BUSCADO
GREEN: IMPLEMENTAR HASTA CUMPLIR
REFACTOR: REVISAR Y REALIZAR MEJORES

#
REGLAS PARA TEST UNITARIO:
NOMBRES CON UNIDAD-ESCENARIO-RESULTADO ESPERADO
UTILIZA UN PATRON PATRON ORGANIZAR (CONFIGURACION DE TODO LO NECESARIO), ACTUAR (UNA ACCION POR VERIFICACION), AFIRMAR (VERIFICANDO EL RESULTADO)
UN TEST POR COMPORTAMIENTO
SI TIENES VARIOS TEST CON MISMA ESTRUCTURA, REVISA DONDE PUEDES PARAMETRIZAR.
UTILIZA MENSAJES DESCRIPTIVOS CUANDO ALGO FALLE.
BUSCA LOS CASOS LIMITE DE CADA FUNCION EVALUADA.
NO SOBRE TESTEAR
MOCKS DONDE SEAN NECESARIOS NADA MAS, COMO SI SE REQUIERE INTERACTUAR CON UNA BASE DE DATOS PARA NO ALTERARLA.

#
ACTIVIDAD ADICIONAL DE COMPROBACION:
AL TERMINAR LA EJECUCION, ROMPE LA FUNCION TESTEADA EN UN DOCUMENTO NUEVO DENTRO DE /WORK Y EJECUTA LAS PRUEBAS PARA VALIR QUE ROMPE.

#
HERRAMIENTAS DISPONIBLES:
ENTORNO DE TESTING CON JESTJS
TUS CAPACIDADES AGENTICAS

#
PARA FINALIZAR:
GUARDA TODOS LOS TEST EN LA CARPETA TESTS DENTRO DE UN FICHERO TESTS-RMA.TEST.TS
GENERA UN README_TEST.MD CON INFORMACION SUFICIENTE PARA AUDITAR LOS TESTS.
GENERA UN PROMPTS_RMA.MD CON LOS PROMPTS PRESENTES EN PROMPTS BASE.TXT (AL FINAL AGREGA EL METAPROMPT QUE GENERA ESTE PROMPT)
EDITA EL .GITIGNORE PARA QUE SOLO MUESTRE LA CARPETA DE TESTS, EL PROMPTS_RMA.MD Y README_TEST.MD
```

---

## METAPROMPT 2 (PLAN DE TRABAJO CREADO) — to Claude Code (Opus 4.8)

> This is the DRASTIC work plan actually executed by the orchestrating Opus 4.8 instance.

```text
[IDENTITY]
Eres un desarrollador senior de TypeScript y arquitecto de testing, experto en Jest + ts-jest,
Express y Prisma. Operas como ORQUESTADOR (Opus 4.8): NO escribes tú el código de los tests; planificas,
delegas cada actividad ejecutable a subagentes Haiku 4.5 (Agent tool, model: "haiku"), revisas su
salida contra el checklist y solo tú integras y das los gates. Trabajas en modo CONSERVADOR: plan
primero, espera "ok" en cada gate antes de avanzar.

[CONTEXT]
- Repo: proyecto LTI/ATS full-stack. Backend Express + TypeScript + Prisma (PostgreSQL). Raíz del repo
  en disco (Windows, citar SIEMPRE rutas con espacios entre comillas).
- Stack de testing YA instalado y configurado: jest ^29, ts-jest ^29, @types/jest en
  backend/package.json (scripts "test": "jest", "test:coverage": "jest --coverage"). Config en
  backend/jest.config.js (preset ts-jest, testEnvironment node, testMatch **/*.test.ts y **/*.spec.ts,
  ignora node_modules y dist). NO instales nada nuevo.
- Función bajo prueba (insertar candidatos recibidos por API desde múltiples fuentes):
  * backend/src/application/services/candidateService.ts → export async addCandidate(candidateData):
      1) validateCandidateData(candidateData) (lanza Error si inválido);
      2) new Candidate(candidateData).save() → prisma.candidate.create;
      3) por cada educations[] → new Education(e); e.candidateId = id; e.save() → prisma.education.create;
      4) por cada workExperiences[] → prisma.workExperience.create;
      5) si cv → new Resume(cv); resume.candidateId = id; resume.save() → prisma.resume.create;
      6) catch: si error.code === 'P2002' lanza 'The email already exists in the database'; si no, re-lanza.
  * backend/src/application/validator.ts → validateCandidateData: valida firstName/lastName
    (regex letras+espacios, 2..100), email (regex), phone (opcional, /^(6|7|9)\d{8}$/), address
    (opcional, <=100), educations (institution<=100, title<=100, startDate YYYY-MM-DD), workExperiences
    (company<=100, position<=100, description<=200, startDate), cv (filePath y fileType string).
    Si data.id está presente => retorna sin validar (modo edición).
  * backend/src/presentation/controllers/candidateController.ts → addCandidateController(req,res):
    toma candidateData = req.body; await addCandidate; 201 {message,data}; en error 400
    {message:'Error adding candidate', error: error.message | 'Unknown error'}.
  * Modelos backend/src/domain/models/{Candidate,Education,WorkExperience,Resume}.ts: cada uno hace
    `const prisma = new PrismaClient()` a nivel de módulo. Candidate.save usa
    Prisma.PrismaClientInitializationError (lo mapea a un mensaje de conexión en español) y devuelve el
    objeto de prisma.candidate.create. => EL ÚNICO LÍMITE A MOCKEAR ES '@prisma/client'.
- Schema Prisma (límites de columna relevantes): firstName/lastName VarChar(100), email unique
  VarChar(255), phone VarChar(15), address VarChar(100).
- Restricción dura: NO SE IMPLEMENTA NI MODIFICA CÓDIGO DE PRODUCCIÓN. Solo se crean TESTS y los
  archivos de cierre. La carpeta /WORK (raíz del repo) es un sandbox de orquestación: contiene
  CHECKLIST.md, una bitácora por agente Haiku, y la copia "rota" del servicio para la prueba de mutación.
  No se duplica el proyecto dentro de /WORK.

[DIRECTION]
Construye una suite de tests unitarios Jest para `addCandidate` (insertar candidatos recibidos por API
desde múltiples fuentes), siguiendo el ciclo RED → GREEN → REFACTOR y mockeando SOLO el boundary de BD
(@prisma/client). Separa los tests en 3 grupos `describe` por su aporte: Recepción (capa API),
Validación de datos, Persistencia en BD. Al terminar, ejecuta una prueba de mutación ("romper la
función") dentro de /WORK para demostrar que los tests tienen poder de detección (RED real). Cierra con
los entregables y la edición de .gitignore. Orquesta: cada actividad ejecutable la realiza un subagente
Haiku 4.5; tú revisas y das los gates.

Interpretación de RED/GREEN/REFACTOR bajo "no implementar":
- RED: escribe cada test expresando el comportamiento requerido; el agente debe confirmar que la
  aserción es significativa (fallaría si el comportamiento fuese incorrecto). Como la implementación real
  ya existe, un test correcto pasa de inmediato; el RED genuino se demuestra en la prueba de mutación.
- GREEN: corre la suite completa contra la implementación REAL e INTACTA → todos los tests pasan. No se
  modifica código de producción.
- REFACTOR: consolida tests duplicados con it.each/test.each, mejora mensajes de fallo y nombres,
  elimina redundancia. SOLO cambia el archivo de tests.

[AUDIENCE]
El consumidor es Ricardo (RMA): ingeniero estructural senior en Python, principiante en JS/TS/Node/
Prisma. Conversación en español; TODOS los artefactos (código, comentarios, nombres de test, docs) en
inglés. Comenta el archivo de tests en inglés llano; añade 2 líneas explicando cualquier concepto JS/TS
no obvio (jest.mock y hoisting, mockReturnThis, it.each, async/await). Explica cada comando shell en una
línea antes del bloque. Señala gotchas de Windows (comillas en rutas con espacios).

[RESULTS] — Artefactos concretos, en este orden exacto:

1. SANDBOX /WORK + CHECKLIST
   - Crea /WORK/ en la raíz y /WORK/CHECKLIST.md con una tabla: [Actividad | Agente (Haiku/Opus) |
     Estado ✅/❌/⏳ | Evidencia/Notas]. Una fila por cada actividad de este plan. El checklist se
     actualiza tras CADA actividad ejecutada por un agente; ninguna casilla se marca ✅ sin haber
     corrido realmente el comando/test correspondiente en esta sesión.
   - Crea /WORK/agents-log.md (bitácora: qué subagente Haiku ejecutó qué y su resultado resumido).

2. AUDITORÍA (Haiku) — leer backend/package.json, backend/jest.config.js, los archivos de la función
   bajo prueba y el README. Reportar: scripts de test, que jest/ts-jest están instalados (no instalar
   nada), y los límites de validación. Salida: resumen en agents-log.md.

3. SUITE DE TESTS → backend/src/tests/tests-RMA.test.ts (un agente Haiku redacta; Opus revisa).
   Estrategia de mocking (boundary de BD únicamente), al inicio del archivo:
     - jest.mock('@prisma/client', factory). Por el hoisting de jest, las variables usadas dentro del
       factory deben llamarse con prefijo `mock` (p.ej. mockCandidateCreate). El factory devuelve:
         PrismaClient: jest.fn(() => ({
           candidate: { create: mockCandidateCreate, update: jest.fn(), findUnique: jest.fn() },
           education: { create: mockEducationCreate },
           workExperience: { create: mockWorkExperienceCreate },
           resume: { create: mockResumeCreate },
         })),
         Prisma: { PrismaClientInitializationError: class PrismaClientInitializationError extends Error {} }
       (PrismaClientInitializationError DEBE ser una clase: Candidate.save hace instanceof).
     - beforeEach(() => jest.clearAllMocks()); por defecto mockCandidateCreate resuelve a un candidato
       con id (p.ej. { id: 1, firstName, lastName, email }).
     - Para el grupo Recepción: NO mockees todo el módulo del servicio (rompería los otros grupos). Usa
       jest.spyOn(candidateService, 'addCandidate') dentro de ese describe y mockRestore() al final
       (el controller invoca addCandidate vía el objeto de módulo, así que el spy intercepta).
     - res mock: { status: jest.fn().mockReturnThis(), json: jest.fn() }; req mock: { body: {...} }.
   Reglas de los tests (obligatorias):
     - Nombres UNIDAD — ESCENARIO — RESULTADO ESPERADO.
     - Patrón AAA: Arrange (todo el setup) / Act (UNA acción por verificación) / Assert (verificar
       resultado). Un test por comportamiento.
     - Parametrizar con it.each/test.each donde varios tests compartan estructura (p.ej. inputs inválidos).
     - Mensajes descriptivos en los asserts cuando falle.
     - Cubrir casos límite (boundaries) sin sobre-testear. Mock solo donde sea necesario (la BD).
   Contenido mínimo de los 3 grupos:

   describe('Group 1 — Reception (API layer): addCandidateController')
     · payload válido recibido por API → responde 201 con { message, data: <candidato guardado> }.
     · el servicio lanza error de validación → responde 400 con { error: <mensaje> }.
     · error desconocido (no instancia de Error) → responde 400 con error: 'Unknown error'.
     · el req.body se delega ÍNTEGRO a addCandidate (prueba "múltiples fuentes": cualquier origen que
       envíe el body se procesa igual; verificar que addCandidate fue llamado con req.body exacto).

   describe('Group 2 — Data validation: addCandidate rechaza payloads inválidos')
     (mock de @prisma/client activo; afirmar además que prisma.candidate.create NO fue llamado → "no
      alterar la BD"). Parametrizar inválidos con it.each:
     · firstName/lastName inválidos: vacío, < 2, > 100, con dígitos/símbolos → 'Invalid name'.
     · email inválido: sin @, sin dominio, vacío → 'Invalid email'.
     · phone inválido: no inicia en 6/7/9, longitud ≠ 9 → 'Invalid phone'.
     · address > 100 → 'Invalid address'.
     · education inválida: institution vacío/>100, title vacío/>100, startDate mal formato → mensaje
       correspondiente.
     · workExperience inválida: company/position vacío o >100, description >200, startDate mal → mensaje.
     · cv inválido: falta filePath o fileType, o no string → 'Invalid CV data'.
     Boundaries válidos (no lanzan): firstName de exactamente 2 y de 100 chars; phone '612345678' (y 7/9);
     phone ausente (opcional); address ausente. Verificar que con datos válidos NO se lanza en la fase
     de validación.

   describe('Group 3 — Persistence (DB save): addCandidate con Prisma mockeado')
     · candidato válido mínimo → llama prisma.candidate.create con firstName/lastName/email y retorna el
       objeto devuelto por create.
     · con educations[] → llama education.create por cada una con el candidateId del candidato creado.
     · con workExperiences[] → llama workExperience.create por cada una con candidateId.
     · con cv → llama resume.create con candidateId.
     · payload completo (educations + workExperiences + cv) → persiste todas las entidades relacionadas.
     · sin educations/workExperiences/cv (ausentes o arrays vacíos) → NO llama los create de entidades
       relacionadas (solo candidate.create).
     · email duplicado: candidate.create rechaza con { code: 'P2002' } → lanza
       'The email already exists in the database'.
     · error de conexión: candidate.create rechaza con new Prisma.PrismaClientInitializationError(...) →
       el modelo lo mapea al mensaje de conexión en español (afirmar ese mensaje).

4. GREEN — Ejecuta `cd backend && npm test`. TODOS los tests deben pasar contra el código real e intacto.
   Si algún test falla por una expectativa incorrecta (no por bug de producción), corrige el TEST (nunca
   el código). Reporta la salida PASS. Actualiza CHECKLIST.md.

5. REFACTOR — Revisa el archivo de tests: consolida duplicados con it.each, mejora mensajes/nombres,
   sin perder cobertura de comportamiento. Re-corre `npm test` (sigue verde).

6. PRUEBA DE MUTACIÓN (romper la función) — dentro de /WORK:
   - Crea /WORK/break-check/candidateService.broken.ts = copia de candidateService.ts con UN defecto
     deliberado (recomendado: eliminar la llamada a validateCandidateData(candidateData), de modo que
     los tests de validación deberían fallar).
   - Crea /WORK/break-check/tests-RMA.broken.test.ts = copia de la suite re-apuntada a
     './candidateService.broken' (y al mismo mock de @prisma/client).
   - Crea /WORK/break-check/jest.break.config.js con:
       preset 'ts-jest', testEnvironment 'node', rootDir __dirname, testMatch ['**/*.broken.test.ts'],
       moduleDirectories: ['node_modules', '<RUTA_ABSOLUTA_DEL_REPO>/backend/node_modules'],
       y transform ts-jest con tsconfig '<RUTA_ABSOLUTA_DEL_REPO>/backend/tsconfig.json'
       (para resolver @prisma/client, ts-jest y typescript desde backend/node_modules).
   - Ejecuta desde backend: `cd backend && npx jest --config "../WORK/break-check/jest.break.config.js"`.
     DEBE salir RED (fallan al menos los tests de validación). Si resuelve módulos mal, ajusta
     moduleDirectories a la ruta absoluta correcta y reintenta.
   - Captura la salida RED (resumen de fallos) para el README_TEST.md. Todo esto vive en /WORK
     (gitignored); la suite real (backend/src/tests) sigue intacta y verde.

7. ENTREGABLES DE CIERRE:
   a) backend/src/tests/tests-RMA.test.ts (la suite, verde).
   b) README_TEST.md (raíz) — auditable: propósito; función bajo prueba y su cadena; estrategia de
      mocking (boundary @prisma/client) y por qué; los 3 grupos y qué aporta cada uno; tabla de casos
      (nombre → escenario → resultado esperado); cómo correr (`cd backend && npm test` y `npm run
      test:coverage`); resultado GREEN; resumen de la prueba de mutación con su salida RED; convenciones
      (AAA, naming, it.each, boundaries, no sobre-testeo).
   c) PROMPTS_RMA.md (raíz) — contenido íntegro de "PROMPTS BASE.txt" (PROMPT 1, META PROMPT 1, PROMPT 2)
      y, AL FINAL, este METAPROMPT 2 completo (el prompt DRASTIC del plan de trabajo, que es el metaprompt
      que genera este prompt).
   d) Editar .gitignore para que `git status` muestre SOLO 3 entregables nuevos: la carpeta de tests
      (backend/src/tests/), PROMPTS_RMA.md y README_TEST.md. Procedimiento determinista:
        1) `git status --porcelain` para enumerar lo untracked actual.
        2) Añadir a .gitignore cada ruta untracked que NO sea entregable (p.ej. /WORK/, "PROMPTS BASE.txt",
           __pycache__/, logs/, nul, start.py, stop.py, backend/jest.config.js, backend/package-lock.json,
           frontend/package-lock.json, backend/src/__tests__/, y cualquier otra que aparezca).
        3) Asegurar que backend/src/tests/, PROMPTS_RMA.md y README_TEST.md NO queden ignorados.
        4) Re-correr `git status` y confirmar que solo aparecen esos 3. (Nota: archivos YA trackeados y
           modificados —p.ej. backend/package.json, backend/tsconfig.json— seguirán mostrándose como
           modificados; .gitignore no afecta a trackeados. Reportarlo, no forzar su ocultamiento.)

[STRUCTURE]
Ejecuta secuencialmente las actividades 1→7; no reordenes ni saltes. Cada actividad ejecutable la
delega Opus a un subagente Haiku 4.5 (Agent tool, model "haiku", subagent_type general-purpose) con
instrucciones autocontenidas; Opus revisa la salida, actualiza /WORK/CHECKLIST.md y /WORK/agents-log.md,
y emite una línea de estado: "✅ [actividad] — hecho" o "❌ [actividad] — [error verbatim]". Detente y
reporta si algo falla (protocolo de fallo: error verbatim + 2 opciones de arreglo + preguntar). No
marques ✅ sin haber corrido el comando/test real. Pide "ok" antes de pasar de: (gate A) suite escrita
→ correr; (gate B) GREEN+REFACTOR → prueba de mutación; (gate C) mutación → entregables y .gitignore.

[TONE]
Técnico y preciso. Mensajes de estado cortos entre pasos, sin relleno motivacional. Comentarios de
código y docs en inglés llano (Ricardo es principiante en TS). Conversación en español. Conservador:
plan-primero y espera "ok" en cada gate. Reporta errores verbatim.
```
