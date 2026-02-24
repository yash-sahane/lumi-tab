import { Response } from "express";

export interface ApiResponseData<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    unreadCount?: number;
    [key: string]: unknown;
  };
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export class ApiResponse {
  /**
   * Send a success response
   */
  static success<T>(
    res: Response,
    data: T,
    message?: string,
    statusCode: number = 200,
    meta?: ApiResponseData["meta"],
  ): Response {
    const response: ApiResponseData<T> = {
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
  static created<T>(res: Response, data: T, message?: string): Response {
    return this.success(res, data, message || "Created successfully", 201);
  }

  /**
   * Send a no content response (204)
   */
  static noContent(res: Response): Response {
    return res.status(204).send();
  }

  /**
   * Send an error response
   */
  static error(
    res: Response,
    code: string,
    message: string,
    statusCode: number = 400,
    details?: unknown,
  ): Response {
    const response: ApiResponseData = {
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
  static badRequest(
    res: Response,
    message: string,
    details?: unknown,
  ): Response {
    return this.error(res, "BAD_REQUEST", message, 400, details);
  }

  /**
   * Send an unauthorized error (401)
   */
  static unauthorized(
    res: Response,
    message: string = "Unauthorized",
  ): Response {
    return this.error(res, "UNAUTHORIZED", message, 401);
  }

  /**
   * Send a forbidden error (403)
   */
  static forbidden(res: Response, message: string = "Forbidden"): Response {
    return this.error(res, "FORBIDDEN", message, 403);
  }

  /**
   * Send a not found error (404)
   */
  static notFound(
    res: Response,
    message: string = "Resource not found",
  ): Response {
    return this.error(res, "NOT_FOUND", message, 404);
  }

  /**
   * Send a conflict error (409)
   */
  static conflict(res: Response, message: string): Response {
    return this.error(res, "CONFLICT", message, 409);
  }

  /**
   * Send a validation error (422)
   */
  static validationError(
    res: Response,
    message: string,
    details?: unknown,
  ): Response {
    return this.error(res, "VALIDATION_ERROR", message, 422, details);
  }

  /**
   * Send an internal server error (500)
   */
  static internalError(
    res: Response,
    message: string = "Internal server error",
  ): Response {
    return this.error(res, "INTERNAL_ERROR", message, 500);
  }

  /**
   * Send a paginated response
   */
  static paginated<T>(
    res: Response,
    data: T[],
    page: number,
    limit: number,
    total: number,
  ): Response {
    return this.success(res, data, undefined, 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  }
}
