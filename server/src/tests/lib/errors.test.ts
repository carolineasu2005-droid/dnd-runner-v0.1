import { describe, it, expect } from 'vitest';
import { AppError, ErrorCodes, notFound, validationError, notImplemented, badRequest, conflict } from '../../lib/errors.js';

describe('AppError', () => {
  it('creates an error with code, statusCode, and message', () => {
    const err = new AppError('TEST_ERROR', 400, 'Test message');
    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe('AppError');
    expect(err.code).toBe('TEST_ERROR');
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe('Test message');
  });
});

describe('ErrorCodes', () => {
  it('has expected error codes', () => {
    expect(ErrorCodes.NOT_FOUND).toBe('NOT_FOUND');
    expect(ErrorCodes.VALIDATION_ERROR).toBe('VALIDATION_ERROR');
    expect(ErrorCodes.NOT_IMPLEMENTED).toBe('NOT_IMPLEMENTED');
    expect(ErrorCodes.INTERNAL_ERROR).toBe('INTERNAL_ERROR');
    expect(ErrorCodes.CONFLICT).toBe('CONFLICT');
    expect(ErrorCodes.BAD_REQUEST).toBe('BAD_REQUEST');
  });
});

describe('factory functions', () => {
  it('notFound throws AppError with 404', () => {
    try {
      notFound('Custom not found');
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).statusCode).toBe(404);
      expect((err as AppError).code).toBe('NOT_FOUND');
      expect((err as AppError).message).toBe('Custom not found');
    }
  });

  it('notFound uses default message', () => {
    try {
      notFound();
    } catch (err) {
      expect((err as AppError).message).toBe('The requested resource was not found.');
    }
  });

  it('validationError throws AppError with 400', () => {
    try {
      validationError('Invalid field');
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).statusCode).toBe(400);
      expect((err as AppError).code).toBe('VALIDATION_ERROR');
      expect((err as AppError).message).toBe('Invalid field');
    }
  });

  it('notImplemented throws AppError with 501', () => {
    try {
      notImplemented('Not done yet');
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).statusCode).toBe(501);
      expect((err as AppError).code).toBe('NOT_IMPLEMENTED');
      expect((err as AppError).message).toBe('Not done yet');
    }
  });

  it('badRequest throws AppError with 400', () => {
    try {
      badRequest('Bad request');
    } catch (err) {
      expect((err as AppError).statusCode).toBe(400);
      expect((err as AppError).code).toBe('BAD_REQUEST');
    }
  });

  it('conflict throws AppError with 409', () => {
    try {
      conflict('Conflict');
    } catch (err) {
      expect((err as AppError).statusCode).toBe(409);
      expect((err as AppError).code).toBe('CONFLICT');
    }
  });
});
