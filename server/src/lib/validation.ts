import { validationError } from './errors.js';

export function requireField(obj: Record<string, unknown>, key: string): void {
  if (obj[key] === undefined || obj[key] === null) {
    validationError(`Field '${key}' is required.`);
  }
}

export function requireNonEmptyString(value: unknown, label: string): void {
  if (typeof value !== 'string' || value.trim().length === 0) {
    validationError(`Field '${label}' must be a non-empty string.`);
  }
}

export function validateRequiredFields(
  obj: Record<string, unknown>,
  keys: string[],
): void {
  for (const key of keys) {
    requireField(obj, key);
  }
}
