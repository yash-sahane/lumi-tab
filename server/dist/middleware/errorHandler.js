"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFoundHandler = exports.errorHandler = exports.HttpError = void 0;
const zod_1 = require("zod");
const utils_1 = require("../utils");
const config_1 = require("../config");
/**
 * Custom application error class
 */
class HttpError extends Error {
    statusCode;
    code;
    details;
    constructor(statusCode, code, message, details) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
        this.name = 'HttpError';
        Error.captureStackTrace(this, this.constructor);
    }
    static badRequest(message, details) {
        return new HttpError(400, 'BAD_REQUEST', message, details);
    }
    static unauthorized(message = 'Unauthorized') {
        return new HttpError(401, 'UNAUTHORIZED', message);
    }
    static forbidden(message = 'Forbidden') {
        return new HttpError(403, 'FORBIDDEN', message);
    }
    static notFound(message = 'Resource not found') {
        return new HttpError(404, 'NOT_FOUND', message);
    }
    static conflict(message) {
        return new HttpError(409, 'CONFLICT', message);
    }
    static validationError(message, details) {
        return new HttpError(422, 'VALIDATION_ERROR', message, details);
    }
    static internal(message = 'Internal server error') {
        return new HttpError(500, 'INTERNAL_ERROR', message);
    }
}
exports.HttpError = HttpError;
/**
 * Global error handling middleware
 */
const errorHandler = (err, req, res, _next) => {
    // Log the error
    utils_1.logger.error(`Error: ${err.message}`, {
        stack: err.stack,
        path: req.path,
        method: req.method,
        body: req.body,
        query: req.query,
    });
    // Handle Zod validation errors
    if (err instanceof zod_1.ZodError) {
        const details = err.issues.map((issue) => ({
            field: issue.path.join('.'),
            message: issue.message,
        }));
        utils_1.ApiResponse.validationError(res, 'Validation failed', details);
        return;
    }
    // Handle custom HttpError
    if (err instanceof HttpError) {
        utils_1.ApiResponse.error(res, err.code, err.message, err.statusCode, err.details);
        return;
    }
    // Handle Prisma errors
    if (err.name === 'PrismaClientKnownRequestError') {
        const prismaErr = err;
        switch (prismaErr.code) {
            case 'P2002':
                utils_1.ApiResponse.conflict(res, 'A record with this value already exists');
                return;
            case 'P2025':
                utils_1.ApiResponse.notFound(res, 'Record not found');
                return;
            default:
                utils_1.ApiResponse.badRequest(res, 'Database error');
                return;
        }
    }
    // Handle JWT errors
    if (err.name === 'JsonWebTokenError') {
        utils_1.ApiResponse.unauthorized(res, 'Invalid token');
        return;
    }
    if (err.name === 'TokenExpiredError') {
        utils_1.ApiResponse.unauthorized(res, 'Token has expired');
        return;
    }
    // Default error response
    const statusCode = err.statusCode || 500;
    const message = config_1.env.isProduction && statusCode === 500
        ? 'Internal server error'
        : err.message;
    utils_1.ApiResponse.error(res, err.code || 'INTERNAL_ERROR', message, statusCode);
};
exports.errorHandler = errorHandler;
/**
 * 404 handler for undefined routes
 */
const notFoundHandler = (req, res) => {
    utils_1.ApiResponse.notFound(res, `Route ${req.method} ${req.path} not found`);
};
exports.notFoundHandler = notFoundHandler;
//# sourceMappingURL=errorHandler.js.map