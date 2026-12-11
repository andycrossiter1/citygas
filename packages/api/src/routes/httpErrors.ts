import type { Response } from 'express';
import { ZodError } from 'zod';

export class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function assertValidUuid(value: string, fieldName = 'id'): void {
  if (!isUuid(value)) {
    throw new HttpError(400, 'BAD_REQUEST', `Invalid UUID format for ${fieldName}`);
  }
}

export function sendRouteError(res: Response, err: unknown): void {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message, code: err.code, details: err.details });
    return;
  }
  if (err instanceof ZodError) {
    res.status(422).json({
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: err.issues,
    });
    return;
  }
  const pgCode = (err as { code?: string } | null)?.code;
  if (pgCode === '23505' || pgCode === '23503') {
    res.status(409).json({ error: 'Database constraint conflict', code: 'CONFLICT' });
    return;
  }
  if (pgCode === '22P02') {
    res.status(400).json({ error: 'Malformed input syntax', code: 'BAD_REQUEST' });
    return;
  }
  res.status(500).json({ error: 'Internal server error', code: 'INTERNAL_ERROR' });
}
