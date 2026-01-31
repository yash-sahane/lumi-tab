import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { logger, ApiResponse } from '../utils';
import { env } from '../config';

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
  details?: unknown;
}

/**
 * Custom application error class
 */
export class HttpError extends Error implements AppError {
  statusCode: number;
  code: string;
  details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.name = 'HttpError';
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message: string, details?: unknown) {
    return new HttpError(400, 'BAD_REQUEST', message, details);
  }

  static unauthorized(message: string = 'Unauthorized') {
    return new HttpError(401, 'UNAUTHORIZED', message);
  }

  static forbidden(message: string = 'Forbidden') {
    return new HttpError(403, 'FORBIDDEN', message);
  }

  static notFound(message: string = 'Resource not found') {
    return new HttpError(404, 'NOT_FOUND', message);
  }

  static conflict(message: string) {
    return new HttpError(409, 'CONFLICT', message);
  }

  static validationError(message: string, details?: unknown) {
    return new HttpError(422, 'VALIDATION_ERROR', message, details);
  }

  static internal(message: string = 'Internal server error') {
    return new HttpError(500, 'INTERNAL_ERROR', message);
  }
}

/**
 * Global error handling middleware
 */
export const errorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Log the error
  logger.error(`Error: ${err.message}`, {
    stack: err.stack,
    path: req.path,
    method: req.method,
    body: req.body,
    query: req.query,
  });

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    ApiResponse.validationError(res, 'Validation failed', details);
    return;
  }

  // Handle custom HttpError
  if (err instanceof HttpError) {
    ApiResponse.error(res, err.code, err.message, err.statusCode, err.details);
    return;
  }

  // Handle Prisma errors
  if (err.name === 'PrismaClientKnownRequestError') {
    const prismaErr = err as AppError & { code: string };
    switch (prismaErr.code) {
      case 'P2002':
        ApiResponse.conflict(res, 'A record with this value already exists');
        return;
      case 'P2025':
        ApiResponse.notFound(res, 'Record not found');
        return;
      default:
        ApiResponse.badRequest(res, 'Database error');
        return;
    }
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    ApiResponse.unauthorized(res, 'Invalid token');
    return;
  }

  if (err.name === 'TokenExpiredError') {
    ApiResponse.unauthorized(res, 'Token has expired');
    return;
  }

  // Default error response
  const statusCode = err.statusCode || 500;
  const message = env.isProduction && statusCode === 500 
    ? 'Internal server error' 
    : err.message;

  ApiResponse.error(res, err.code || 'INTERNAL_ERROR', message, statusCode);
};

/**
 * 404 handler for undefined routes
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  ApiResponse.notFound(res, `Route ${req.method} ${req.path} not found`);
};
