import { Response } from 'express';
export interface ApiResponseData<T = unknown> {
    success: boolean;
    data?: T;
    message?: string;
    meta?: {
        page?: number;
        limit?: number;
        total?: number;
        totalPages?: number;
    };
    error?: {
        code: string;
        message: string;
        details?: unknown;
    };
}
export declare class ApiResponse {
    /**
     * Send a success response
     */
    static success<T>(res: Response, data: T, message?: string, statusCode?: number, meta?: ApiResponseData['meta']): Response;
    /**
     * Send a created response (201)
     */
    static created<T>(res: Response, data: T, message?: string): Response;
    /**
     * Send a no content response (204)
     */
    static noContent(res: Response): Response;
    /**
     * Send an error response
     */
    static error(res: Response, code: string, message: string, statusCode?: number, details?: unknown): Response;
    /**
     * Send a bad request error (400)
     */
    static badRequest(res: Response, message: string, details?: unknown): Response;
    /**
     * Send an unauthorized error (401)
     */
    static unauthorized(res: Response, message?: string): Response;
    /**
     * Send a forbidden error (403)
     */
    static forbidden(res: Response, message?: string): Response;
    /**
     * Send a not found error (404)
     */
    static notFound(res: Response, message?: string): Response;
    /**
     * Send a conflict error (409)
     */
    static conflict(res: Response, message: string): Response;
    /**
     * Send a validation error (422)
     */
    static validationError(res: Response, message: string, details?: unknown): Response;
    /**
     * Send an internal server error (500)
     */
    static internalError(res: Response, message?: string): Response;
    /**
     * Send a paginated response
     */
    static paginated<T>(res: Response, data: T[], page: number, limit: number, total: number): Response;
}
//# sourceMappingURL=apiResponse.d.ts.map