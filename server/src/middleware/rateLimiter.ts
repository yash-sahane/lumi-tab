import rateLimit from "express-rate-limit";
import { ApiResponse } from "../utils";

/**
 * Global rate limiter for all requests
 */
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per windowMs
  message: "Too many requests from this IP, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    ApiResponse.error(
      res,
      "RATE_LIMIT_EXCEEDED",
      "Too many requests, please try again later",
      429,
    );
  },
});

/**
 * Strict rate limiter for auth routes
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs
  message: "Too many auth attempts, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (_req, res) => {
    ApiResponse.error(
      res,
      "RATE_LIMIT_EXCEEDED",
      "Too many authentication attempts, please try again later",
      429,
    );
  },
});

/**
 * Rate limiter for API endpoints
 */
export const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 60, // Limit each IP to 60 requests per minute
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    ApiResponse.error(
      res,
      "RATE_LIMIT_EXCEEDED",
      "API rate limit exceeded, please slow down",
      429,
    );
  },
});

/**
 * Rate limiter for analytics tracking endpoint (public, more permissive)
 */
export const trackingLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 120, // 120 tracking events per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    ApiResponse.error(
      res,
      "RATE_LIMIT_EXCEEDED",
      "Too many tracking requests, please slow down",
      429,
    );
  },
});

/**
 * Very strict limiter for sensitive operations (password reset, etc.)
 */
export const strictLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Limit each IP to 5 requests per hour
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    ApiResponse.error(
      res,
      "RATE_LIMIT_EXCEEDED",
      "Too many attempts, please try again in an hour",
      429,
    );
  },
});
