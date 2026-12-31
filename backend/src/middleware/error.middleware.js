import { Prisma } from '@prisma/client';
import { env } from '../config.js';
import { ApiError } from '../utils/ApiError.js';

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected error occurred.';
  let details = err.details || null;
  let code = err.code || null;
  let meta = err.meta || null;

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
    statusCode = 409;
    code = 'DUPLICATE_ENTRY';
    const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'value';
    message = target.includes('email')
      ? 'An account with this email address already exists.'
      : `A record with this ${target} already exists.`;
    meta = null;
  }

  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON payload.';
  }

  if (statusCode === 429 && meta?.retryAfterSeconds) {
    res.setHeader('Retry-After', String(meta.retryAfterSeconds));
  }

  if (statusCode >= 500 && env.isProduction) {
    message = 'Internal server error. Please try again later.';
    details = null;
    meta = null;
  }

  if (statusCode >= 500 && !env.isProduction) {
    console.error('[Server Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(code ? { code } : {}),
    ...(details ? { errors: details } : {}),
    ...(meta ? { meta } : {}),
  });
}
