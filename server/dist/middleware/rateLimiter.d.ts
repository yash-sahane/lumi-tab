/**
 * Global rate limiter for all requests
 */
export declare const globalLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * Strict rate limiter for auth routes
 */
export declare const authLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * Rate limiter for API endpoints
 */
export declare const apiLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * Very strict limiter for sensitive operations (password reset, etc.)
 */
export declare const strictLimiter: import("express-rate-limit").RateLimitRequestHandler;
//# sourceMappingURL=rateLimiter.d.ts.map