"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiResponse = void 0;
class ApiResponse {
    /**
     * Send a success response
     */
    static success(res, data, message, statusCode = 200, meta) {
        const response = {
            success: true,
            data,
            ...(message && { message }),
            ...(meta && { meta }),
        };
        return res.status(statusCode).json(response);
    }
    /**
     * Send a created response (201)
     */
    static created(res, data, message) {
        return this.success(res, data, message || 'Created successfully', 201);
    }
    /**
     * Send a no content response (204)
     */
    static noContent(res) {
        return res.status(204).send();
    }
    /**
     * Send an error response
     */
    static error(res, code, message, statusCode = 400, details) {
        const response = {
            success: false,
            error: {
                code,
                message,
                details: details !== undefined ? details : undefined,
            },
        };
        return res.status(statusCode).json(response);
    }
    /**
     * Send a bad request error (400)
     */
    static badRequest(res, message, details) {
        return this.error(res, 'BAD_REQUEST', message, 400, details);
    }
    /**
     * Send an unauthorized error (401)
     */
    static unauthorized(res, message = 'Unauthorized') {
        return this.error(res, 'UNAUTHORIZED', message, 401);
    }
    /**
     * Send a forbidden error (403)
     */
    static forbidden(res, message = 'Forbidden') {
        return this.error(res, 'FORBIDDEN', message, 403);
    }
    /**
     * Send a not found error (404)
     */
    static notFound(res, message = 'Resource not found') {
        return this.error(res, 'NOT_FOUND', message, 404);
    }
    /**
     * Send a conflict error (409)
     */
    static conflict(res, message) {
        return this.error(res, 'CONFLICT', message, 409);
    }
    /**
     * Send a validation error (422)
     */
    static validationError(res, message, details) {
        return this.error(res, 'VALIDATION_ERROR', message, 422, details);
    }
    /**
     * Send an internal server error (500)
     */
    static internalError(res, message = 'Internal server error') {
        return this.error(res, 'INTERNAL_ERROR', message, 500);
    }
    /**
     * Send a paginated response
     */
    static paginated(res, data, page, limit, total) {
        return this.success(res, data, undefined, 200, {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        });
    }
}
exports.ApiResponse = ApiResponse;
//# sourceMappingURL=apiResponse.js.map