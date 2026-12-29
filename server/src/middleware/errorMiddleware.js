import { Prisma } from '@prisma/client';
import { env } from '../config/env.js';

function mapPrismaError(err) {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        return {
          statusCode: 409,
          code: 'DUPLICATE_RECORD',
          message: 'A record with this unique value already exists.',
        };
      case 'P2025':
        return {
          statusCode: 404,
          code: 'RECORD_NOT_FOUND',
          message: 'The requested record was not found.',
        };
      case 'P2003':
        return {
          statusCode: 400,
          code: 'INVALID_REFERENCE',
          message: 'Referenced record does not exist.',
        };
      default:
        return {
          statusCode: 400,
          code: `PRISMA_${err.code}`,
          message: 'Database request could not be processed.',
        };
    }
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    return {
      statusCode: 503,
      code: 'DATABASE_UNAVAILABLE',
      message: 'Database connection could not be established.',
    };
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    return {
      statusCode: 400,
      code: 'DATABASE_VALIDATION_ERROR',
      message: 'Invalid data format sent to database.',
    };
  }

  return null;
}

export function errorMiddleware(err, req, res, _next) {
  const prismaMapped = mapPrismaError(err);

  let statusCode = prismaMapped?.statusCode || err.statusCode || 500;
  let code = prismaMapped?.code || err.code || 'INTERNAL_SERVER_ERROR';
  let message = prismaMapped?.message || err.message || 'An unexpected server error occurred.';
  let details = err.details || null;

  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    code = 'INVALID_JSON';
    message = 'Malformed JSON payload in request body.';
  }

  if (err.type === 'entity.too.large') {
    statusCode = 413;
    code = 'PAYLOAD_TOO_LARGE';
    message = 'Request payload exceeds the maximum allowed size.';
  }

  if (err.message === 'Not allowed by CORS') {
    statusCode = 403;
    code = 'CORS_FORBIDDEN';
    message = 'Origin is not permitted by CORS policy.';
  }

  if (statusCode >= 500) {
    console.error(
      `[error] requestId=${req?.requestId || 'unknown'} status=${statusCode} code=${code} message=${err.message}`
    );
    if (env.isProduction) {
      message = 'An internal server error occurred.';
      details = null;
    }
  }

  const payload = {
    success: false,
    message,
    requestId: req?.requestId || undefined,
    errors: Array.isArray(details) ? details : [],
    error: {
      code,
      ...(details ? { details } : {}),
    },
  };

  if (!env.isProduction && err.stack && statusCode >= 500) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}
