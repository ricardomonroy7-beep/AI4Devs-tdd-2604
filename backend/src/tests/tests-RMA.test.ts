// tests-RMA.test.ts
// Unit tests for addCandidate (insert candidates received via API from multiple sources).
// Only the database boundary (@prisma/client) is mocked; all other code runs for real.

// --- Mock the database boundary (@prisma/client) ---
// jest.mock is HOISTED to the top of the file by ts-jest, ABOVE these imports.
// Because of that hoisting, any variable used inside the mock factory MUST be
// named with a `mock` prefix (Jest allows only those out-of-scope references).
const mockCandidateCreate = jest.fn();
const mockCandidateUpdate = jest.fn();
const mockCandidateFindUnique = jest.fn();
const mockEducationCreate = jest.fn();
const mockWorkExperienceCreate = jest.fn();
const mockResumeCreate = jest.fn();

jest.mock('@prisma/client', () => {
  // PrismaClientInitializationError MUST be a real class: Candidate.save() does
  // `error instanceof Prisma.PrismaClientInitializationError`.
  // Object.setPrototypeOf restores the prototype chain so `instanceof` works even
  // though tsconfig targets ES5 (extending built-in Error otherwise breaks instanceof).
  class PrismaClientInitializationError extends Error {
    constructor(message?: string, ..._rest: any[]) {
      super(message);
      Object.setPrototypeOf(this, PrismaClientInitializationError.prototype);
    }
  }
  return {
    PrismaClient: jest.fn(() => ({
      candidate: { create: mockCandidateCreate, update: mockCandidateUpdate, findUnique: mockCandidateFindUnique },
      education: { create: mockEducationCreate },
      workExperience: { create: mockWorkExperienceCreate },
      resume: { create: mockResumeCreate },
    })),
    Prisma: { PrismaClientInitializationError },
  };
});

import { Prisma } from '@prisma/client';
import { addCandidate } from '../application/services/candidateService';
import * as candidateService from '../application/services/candidateService';
import { addCandidateController } from '../presentation/controllers/candidateController';

// Returns a fresh, minimal VALID candidate payload for each test (avoids shared mutable state).
const validBase = () => ({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  phone: '612345678',
  address: '123 Main Street',
});

beforeEach(() => {
  // clearAllMocks resets call history (not implementations); we re-set defaults below.
  jest.clearAllMocks();
  // Default happy-path: candidate.create returns a saved candidate WITH an id,
  // because addCandidate reads savedCandidate.id to set candidateId on children.
  mockCandidateCreate.mockResolvedValue({ id: 1, firstName: 'John', lastName: 'Doe', email: 'john.doe@example.com' });
  mockEducationCreate.mockResolvedValue({ id: 10 });
  mockWorkExperienceCreate.mockResolvedValue({ id: 20 });
  mockResumeCreate.mockResolvedValue({ id: 30, candidateId: 1, filePath: 'cv.pdf', fileType: 'application/pdf' });
});

describe('Group 1 — Reception (API layer): addCandidateController', () => {
  let addCandidateSpy: jest.SpyInstance;

  // Helper: a fresh Express-like response mock. mockReturnThis() makes res.status(n)
  // return res so the controller can chain res.status(...).json(...).
  const makeRes = () => ({ status: jest.fn().mockReturnThis(), json: jest.fn() }) as any;

  afterEach(() => {
    if (addCandidateSpy) addCandidateSpy.mockRestore();
  });

  it('unit — valid payload received via API — 201 with message and data', async () => {
    // Arrange
    const saved = { id: 1, firstName: 'John', lastName: 'Doe', email: 'john.doe@example.com' };
    addCandidateSpy = jest.spyOn(candidateService, 'addCandidate').mockResolvedValue(saved as any);
    const req = { body: validBase() } as any;
    const res = makeRes();

    // Act
    await addCandidateController(req, res);

    // Assert
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ message: 'Candidate added successfully', data: saved });
  });

  it('unit — service throws validation Error — 400 with error message', async () => {
    // jest.spyOn creates a spy on a real function; it wraps the original and tracks calls.
    // mockRejectedValue makes the spy reject with the given error instead of calling the real function.
    addCandidateSpy = jest.spyOn(candidateService, 'addCandidate').mockRejectedValue(new Error('Invalid name'));
    const req = { body: validBase() } as any;
    const res = makeRes();

    // Act
    await addCandidateController(req, res);

    // Assert
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'Error adding candidate', error: 'Invalid name' });
  });

  it('unit — unknown error (not Error instance) — 400 with Unknown error', async () => {
    // Arrange
    addCandidateSpy = jest.spyOn(candidateService, 'addCandidate').mockRejectedValue('boom');
    const req = { body: validBase() } as any;
    const res = makeRes();

    // Act
    await addCandidateController(req, res);

    // Assert
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'Error adding candidate', error: 'Unknown error' });
  });

  it('unit — req.body delegated whole to addCandidate — service receives entire body', async () => {
    // Arrange
    addCandidateSpy = jest.spyOn(candidateService, 'addCandidate').mockResolvedValue({ id: 1 } as any);
    const req = { body: { anything: 'from any source', firstName: 'X' } } as any;
    const res = makeRes();

    // Act
    await addCandidateController(req, res);

    // Assert
    expect(candidateService.addCandidate).toHaveBeenCalledWith(req.body);
  });
});

describe('Group 2 — Data validation: addCandidate rejects invalid payloads', () => {
  // it.each runs the same test body once per row in the table; each row is [description, payload builder, expected error substring].
  // Use it.each to avoid repeating the same assertion logic for many similar cases.
  it.each([
    ['firstName empty', { ...validBase(), firstName: '' }, 'Invalid name'],
    ['firstName too short (1 char)', { ...validBase(), firstName: 'A' }, 'Invalid name'],
    ['firstName too long (101 chars)', { ...validBase(), firstName: 'a'.repeat(101) }, 'Invalid name'],
    ['firstName with digits', { ...validBase(), firstName: 'John3' }, 'Invalid name'],
    ['lastName empty', { ...validBase(), lastName: '' }, 'Invalid name'],
    ['email without @', { ...validBase(), email: 'noatsign.com' }, 'Invalid email'],
    ['email without domain', { ...validBase(), email: 'john@' }, 'Invalid email'],
    ['email empty', { ...validBase(), email: '' }, 'Invalid email'],
    ['phone not starting with 6/7/9', { ...validBase(), phone: '123456789' }, 'Invalid phone'],
    ['phone too short', { ...validBase(), phone: '61234567' }, 'Invalid phone'],
    ['phone too long', { ...validBase(), phone: '6123456789' }, 'Invalid phone'],
    ['address too long (101 chars)', { ...validBase(), address: 'a'.repeat(101) }, 'Invalid address'],
    ['education institution empty', { ...validBase(), educations: [{ institution: '', title: 'BSc', startDate: '2020-01-01' }] }, 'Invalid institution'],
    ['education title empty', { ...validBase(), educations: [{ institution: 'MIT', title: '', startDate: '2020-01-01' }] }, 'Invalid title'],
    ['education bad startDate', { ...validBase(), educations: [{ institution: 'MIT', title: 'BSc', startDate: '01-01-2020' }] }, 'Invalid date'],
    ['workExperience company empty', { ...validBase(), workExperiences: [{ company: '', position: 'Dev', startDate: '2020-01-01' }] }, 'Invalid company'],
    ['workExperience position empty', { ...validBase(), workExperiences: [{ company: 'ACME', position: '', startDate: '2020-01-01' }] }, 'Invalid position'],
    ['workExperience description too long (201)', { ...validBase(), workExperiences: [{ company: 'ACME', position: 'Dev', description: 'a'.repeat(201), startDate: '2020-01-01' }] }, 'Invalid description'],
    ['workExperience bad startDate', { ...validBase(), workExperiences: [{ company: 'ACME', position: 'Dev', startDate: 'bad' }] }, 'Invalid date'],
    ['cv missing filePath', { ...validBase(), cv: { fileType: 'application/pdf' } }, 'Invalid CV data'],
    ['cv missing fileType', { ...validBase(), cv: { filePath: 'cv.pdf' } }, 'Invalid CV data'],
    ['cv filePath not a string', { ...validBase(), cv: { filePath: 123, fileType: 'application/pdf' } }, 'Invalid CV data'],
  ])(
    'unit — %s — rejects with substring and does not touch DB',
    async (description, payload, expectedSubstring) => {
      // Act & Assert
      await expect(addCandidate(payload)).rejects.toThrow(expectedSubstring);
      expect(mockCandidateCreate).not.toHaveBeenCalled();
    }
  );

  // Valid boundary tests: these should NOT throw and should call candidate.create (happy path).
  it.each([
    ['firstName exactly 2 chars', { ...validBase(), firstName: 'Al' }],
    ['firstName exactly 100 chars', { ...validBase(), firstName: 'a'.repeat(100) }],
    ['phone starting with 6', { ...validBase(), phone: '612345678' }],
    ['phone starting with 7', { ...validBase(), phone: '712345678' }],
    ['phone starting with 9', { ...validBase(), phone: '912345678' }],
    // `const p: any` so TypeScript's strict mode allows `delete` on these fields
    // (delete on a required, non-optional property is a compile error otherwise).
    ['phone absent', (() => { const p: any = validBase(); delete p.phone; return p; })()],
    ['address absent', (() => { const p: any = validBase(); delete p.address; return p; })()],
  ])(
    'unit — %s — resolves and calls candidate.create',
    async (description, payload) => {
      // Act & Assert
      await expect(addCandidate(payload)).resolves.toBeDefined();
      expect(mockCandidateCreate).toHaveBeenCalled();
    }
  );
});

describe('Group 3 — Persistence (DB save): addCandidate with Prisma mocked', () => {
  it('unit — minimal valid candidate — calls candidate.create and returns result', async () => {
    // Arrange
    const payload = validBase();

    // Act
    const result = await addCandidate(payload);

    // Assert
    expect(mockCandidateCreate).toHaveBeenCalledWith({ data: expect.objectContaining({ firstName: 'John', lastName: 'Doe', email: 'john.doe@example.com' }) });
    expect(result).toEqual({ id: 1, firstName: 'John', lastName: 'Doe', email: 'john.doe@example.com' });
  });

  it('unit — with two educations — education.create called twice with candidateId', async () => {
    // Arrange
    const payload = {
      ...validBase(),
      educations: [
        { institution: 'MIT', title: 'BSc', startDate: '2020-01-01' },
        { institution: 'Stanford', title: 'MSc', startDate: '2021-01-01' },
      ],
    };

    // Act
    await addCandidate(payload);

    // Assert
    expect(mockEducationCreate).toHaveBeenCalledTimes(2);
    expect(mockEducationCreate).toHaveBeenCalledWith({ data: expect.objectContaining({ candidateId: 1, institution: 'MIT' }) });
    expect(mockEducationCreate).toHaveBeenCalledWith({ data: expect.objectContaining({ candidateId: 1, institution: 'Stanford' }) });
  });

  it('unit — with one workExperience — workExperience.create called with candidateId', async () => {
    // Arrange
    const payload = {
      ...validBase(),
      workExperiences: [{ company: 'ACME', position: 'Dev', startDate: '2020-01-01' }],
    };

    // Act
    await addCandidate(payload);

    // Assert
    expect(mockWorkExperienceCreate).toHaveBeenCalledWith({ data: expect.objectContaining({ candidateId: 1, company: 'ACME' }) });
  });

  it('unit — with cv — resume.create called with candidateId', async () => {
    // Arrange
    const payload = {
      ...validBase(),
      cv: { filePath: 'cv.pdf', fileType: 'application/pdf' },
    };

    // Act
    await addCandidate(payload);

    // Assert
    expect(mockResumeCreate).toHaveBeenCalledWith({ data: expect.objectContaining({ candidateId: 1, filePath: 'cv.pdf', fileType: 'application/pdf' }) });
  });

  it('unit — full payload (educations + workExperiences + cv) — all creates called', async () => {
    // Arrange
    const payload = {
      ...validBase(),
      educations: [{ institution: 'MIT', title: 'BSc', startDate: '2020-01-01' }],
      workExperiences: [{ company: 'ACME', position: 'Dev', startDate: '2020-01-01' }],
      cv: { filePath: 'cv.pdf', fileType: 'application/pdf' },
    };

    // Act
    await addCandidate(payload);

    // Assert
    expect(mockCandidateCreate).toHaveBeenCalledTimes(1);
    expect(mockEducationCreate).toHaveBeenCalled();
    expect(mockWorkExperienceCreate).toHaveBeenCalled();
    expect(mockResumeCreate).toHaveBeenCalled();
  });

  it('unit — no related data (fields absent) — only candidate.create called', async () => {
    // Arrange
    const payload = validBase();

    // Act
    await addCandidate(payload);

    // Assert
    expect(mockCandidateCreate).toHaveBeenCalledTimes(1);
    expect(mockEducationCreate).not.toHaveBeenCalled();
    expect(mockWorkExperienceCreate).not.toHaveBeenCalled();
    expect(mockResumeCreate).not.toHaveBeenCalled();
  });

  it('unit — no related data (fields empty) — only candidate.create called', async () => {
    // Arrange
    const payload = { ...validBase(), educations: [], workExperiences: [], cv: {} };

    // Act
    await addCandidate(payload);

    // Assert
    expect(mockCandidateCreate).toHaveBeenCalledTimes(1);
    expect(mockEducationCreate).not.toHaveBeenCalled();
    expect(mockWorkExperienceCreate).not.toHaveBeenCalled();
    expect(mockResumeCreate).not.toHaveBeenCalled();
  });

  it('unit — duplicate email — candidate.create rejects P2002 — throws mapped message', async () => {
    // Arrange
    mockCandidateCreate.mockRejectedValueOnce({ code: 'P2002' });
    const payload = validBase();

    // Act & Assert
    await expect(addCandidate(payload)).rejects.toThrow('The email already exists in the database');
  });

  it('unit — connection error — candidate.create rejects PrismaClientInitializationError — throws Spanish message', async () => {
    // Arrange
    // The real Prisma type requires (message, clientVersion); our mock class extends
    // Error and ignores the extra arg at runtime, but the 2nd arg satisfies the compiler.
    mockCandidateCreate.mockRejectedValueOnce(new Prisma.PrismaClientInitializationError('db down', 'test-client-version'));
    const payload = validBase();

    // Act & Assert
    await expect(addCandidate(payload)).rejects.toThrow('No se pudo conectar con la base de datos');
  });
});
