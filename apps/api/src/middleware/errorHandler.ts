import { Request, Response, NextFunction } from 'express';
import { Prisma } from '../../generated/client';
import { ZodError } from 'zod';
import { logger } from '../config/logger';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: unknown
  ) {
    super(message);
  }
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'One or more input fields failed validation.',
      details: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'record';
      return res.status(409).json({
        error: `Duplicate ${target} already exists`,
        message: `A record with the same ${target} already exists.`,
      });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({
        error: 'Record not found',
        message: 'The requested record could not be found.',
      });
    }
    if (err.code === 'P2003') {
      return res.status(400).json({
        error: 'Invalid reference',
        message: 'Referenced parent record does not exist.',
      });
    }
  }

  logger.error({ err, path: req.path, method: req.method }, 'Unhandled API error');
  return res.status(500).json({
    error: 'Internal server error',
    message: 'An unexpected error occurred. Please try again.',
  });
}
