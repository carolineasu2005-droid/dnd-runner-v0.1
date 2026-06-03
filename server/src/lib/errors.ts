export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(code: string, statusCode: number, message: string) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export const ErrorCodes = {
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_IMPLEMENTED: 'NOT_IMPLEMENTED',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  CONFLICT: 'CONFLICT',
  BAD_REQUEST: 'BAD_REQUEST',
} as const;

export function notImplemented(message?: string): never {
  throw new AppError(
    ErrorCodes.NOT_IMPLEMENTED,
    501,
    message ?? 'This feature is not yet implemented.',
  );
}

export function notFound(message?: string): never {
  throw new AppError(
    ErrorCodes.NOT_FOUND,
    404,
    message ?? 'The requested resource was not found.',
  );
}

export function validationError(message: string): never {
  throw new AppError(
    ErrorCodes.VALIDATION_ERROR,
    400,
    message,
  );
}

export function badRequest(message: string): never {
  throw new AppError(
    ErrorCodes.BAD_REQUEST,
    400,
    message,
  );
}

export function conflict(message: string): never {
  throw new AppError(
    ErrorCodes.CONFLICT,
    409,
    message,
  );
}
