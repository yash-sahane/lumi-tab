import { Request, Response, NextFunction } from 'express';
export interface AppError extends Error {
    statusCode?: number;
    code?: string;
    details?: unknown;
}
/**
 * Custom application error class
 */
export declare class HttpError extends Error implements AppError {
    statusCode: number;
    code: string;
    details?: unknown;
    constructor(statusCode: number, code: string, message: string, details?: unknown);
    static badRequest(message: string, details?: unknown): HttpError;
    static unauthorized(message?: string): HttpError;
    static forbidden(message?: string): HttpError;
    static notFound(message?: string): HttpError;
    static conflict(message: string): HttpError;
    static validationError(message: string, details?: unknown): HttpError;
    static internal(message?: string): HttpError;
}
/**
 * Global error handling middleware
 */
export declare const errorHandler: (err: AppError, req: Request, res: Response, _next: NextFunction) => void;
/**
 * 404 handler for undefined routes
 */
export declare const notFoundHandler: (req: Request, res: Response) => void;
//# sourceMappingURL=errorHandler.d.ts.map