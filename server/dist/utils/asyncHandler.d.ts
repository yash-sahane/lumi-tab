import { Request, Response, NextFunction, RequestHandler } from 'express';
/**
 * Wraps an async route handler to automatically catch errors
 * and pass them to the error handling middleware
 */
type AsyncRequestHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;
export declare const asyncHandler: (fn: AsyncRequestHandler) => RequestHandler;
/**
 * Alternative: Wraps an async function that might throw
 */
export declare const tryCatch: <T>(promise: Promise<T>) => Promise<[T, null] | [null, Error]>;
export {};
//# sourceMappingURL=asyncHandler.d.ts.map