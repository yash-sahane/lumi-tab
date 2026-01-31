import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ApiResponse } from '../utils';

type ValidationTarget = 'body' | 'query' | 'params';

/**
 * Middleware to validate request data using Zod schemas
 */
export const validate = (
  schema: ZodSchema,
  target: ValidationTarget = 'body'
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const data = req[target];
      const result = schema.safeParse(data);

      if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));

        ApiResponse.validationError(res, 'Validation failed', errors);
        return;
      }

      // Replace the request data with the validated data
      req[target] = result.data;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));
        ApiResponse.validationError(res, 'Validation failed', errors);
        return;
      }
      next(error);
    }
  };
};

/**
 * Validate multiple targets at once
 */
export const validateMultiple = (schemas: {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const allErrors: { field: string; message: string }[] = [];

    for (const [target, schema] of Object.entries(schemas)) {
      if (schema) {
        const data = req[target as ValidationTarget];
        const result = schema.safeParse(data);

        if (!result.success) {
          const errors = result.error.issues.map((issue) => ({
            field: `${target}.${issue.path.join('.')}`,
            message: issue.message,
          }));
          allErrors.push(...errors);
        } else {
          req[target as ValidationTarget] = result.data;
        }
      }
    }

    if (allErrors.length > 0) {
      ApiResponse.validationError(res, 'Validation failed', allErrors);
      return;
    }

    next();
  };
};
