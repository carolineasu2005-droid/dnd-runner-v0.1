import type { FastifyReply } from 'fastify';
import { AppError } from './errors.js';

export interface ApiSuccessResponse<T> {
  ok: true;
  data: T;
}

export interface ApiListResponse<T> {
  ok: true;
  data: T[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface ApiErrorResponse {
  ok: false;
  error: {
    code: string;
    message: string;
  };
}

export function success<T>(data: T): ApiSuccessResponse<T> {
  return { ok: true, data };
}

export function list<T>(
  data: T[],
  total: number,
  page = 1,
  pageSize = 50,
): ApiListResponse<T> {
  return { ok: true, data, meta: { total, page, pageSize } };
}

export function errorResponse(code: string, message: string): ApiErrorResponse {
  return { ok: false, error: { code, message } };
}

type HandlerFn<T> = () => Promise<T>;

export async function withErrorHandling<T>(
  reply: FastifyReply,
  handler: HandlerFn<T>,
): Promise<T | ApiErrorResponse> {
  try {
    return await handler();
  } catch (err) {
    if (err instanceof AppError) {
      reply.code(err.statusCode);
      return errorResponse(err.code, err.message);
    }
    reply.code(500);
    return errorResponse('INTERNAL_ERROR', 'An unexpected error occurred.');
  }
}
