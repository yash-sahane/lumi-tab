"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.resendVerification = exports.verifyEmail = exports.changePassword = exports.resetPassword = exports.forgotPassword = exports.me = exports.logoutAll = exports.logout = exports.refreshToken = exports.login = exports.register = void 0;
const utils_1 = require("../utils");
const authService = __importStar(require("../services/auth.service"));
/**
 * POST /auth/register
 */
exports.register = (0, utils_1.asyncHandler)(async (req, res) => {
    const data = req.body;
    const ipAddress = req.ip;
    const userAgent = req.headers["user-agent"];
    const result = await authService.register(data, ipAddress, userAgent);
    // Set refresh token in HTTP-only cookie
    res.cookie("refreshToken", result.tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    utils_1.ApiResponse.created(res, {
        user: result.user,
        accessToken: result.tokens.accessToken,
    }, "Registration successful");
});
/**
 * POST /auth/login
 */
exports.login = (0, utils_1.asyncHandler)(async (req, res) => {
    const data = req.body;
    const ipAddress = req.ip;
    const userAgent = req.headers["user-agent"];
    const result = await authService.login(data, ipAddress, userAgent);
    // Set refresh token in HTTP-only cookie
    res.cookie("refreshToken", result.tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    utils_1.ApiResponse.success(res, {
        user: result.user,
        accessToken: result.tokens.accessToken,
    }, "Login successful");
});
/**
 * POST /auth/refresh-token
 */
exports.refreshToken = (0, utils_1.asyncHandler)(async (req, res) => {
    // Get refresh token from cookie or body
    const refreshTokenValue = req.cookies?.refreshToken ||
        req.body?.refreshToken;
    if (!refreshTokenValue) {
        utils_1.ApiResponse.unauthorized(res, "Refresh token required");
        return;
    }
    const tokens = await authService.refreshToken(refreshTokenValue);
    // Update refresh token cookie
    res.cookie("refreshToken", tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    utils_1.ApiResponse.success(res, {
        accessToken: tokens.accessToken,
    });
});
/**
 * POST /auth/logout
 */
exports.logout = (0, utils_1.asyncHandler)(async (req, res) => {
    const refreshTokenValue = req.cookies?.refreshToken;
    if (refreshTokenValue) {
        await authService.logout(refreshTokenValue);
    }
    // Clear the cookie
    res.clearCookie("refreshToken");
    utils_1.ApiResponse.success(res, null, "Logged out successfully");
});
/**
 * POST /auth/logout-all
 */
exports.logoutAll = (0, utils_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        utils_1.ApiResponse.unauthorized(res);
        return;
    }
    await authService.logoutAll(req.user.userId);
    // Clear the cookie
    res.clearCookie("refreshToken");
    utils_1.ApiResponse.success(res, null, "Logged out from all devices");
});
/**
 * GET /auth/me
 */
exports.me = (0, utils_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        utils_1.ApiResponse.unauthorized(res);
        return;
    }
    const user = await authService.getCurrentUser(req.user.userId);
    utils_1.ApiResponse.success(res, user);
});
/**
 * POST /auth/forgot-password
 */
exports.forgotPassword = (0, utils_1.asyncHandler)(async (req, res) => {
    const { email } = req.body;
    // Always return success to prevent email enumeration
    await authService.createPasswordResetToken(email);
    utils_1.ApiResponse.success(res, null, "If an account with that email exists, we sent a password reset link");
});
/**
 * POST /auth/reset-password
 */
exports.resetPassword = (0, utils_1.asyncHandler)(async (req, res) => {
    const { token, password } = req.body;
    await authService.resetPassword(token, password);
    utils_1.ApiResponse.success(res, null, "Password reset successful");
});
/**
 * POST /auth/change-password
 */
exports.changePassword = (0, utils_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        utils_1.ApiResponse.unauthorized(res);
        return;
    }
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(req.user.userId, currentPassword, newPassword);
    // Clear the cookie since all sessions are invalidated
    res.clearCookie("refreshToken");
    utils_1.ApiResponse.success(res, null, "Password changed successfully. Please log in again.");
});
/**
 * POST /auth/verify-email
 */
exports.verifyEmail = (0, utils_1.asyncHandler)(async (req, res) => {
    const { token } = req.body;
    if (!token) {
        utils_1.ApiResponse.badRequest(res, "Verification token is required");
        return;
    }
    await authService.verifyEmail(token);
    utils_1.ApiResponse.success(res, null, "Email verified successfully");
});
/**
 * POST /auth/resend-verification
 */
exports.resendVerification = (0, utils_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        utils_1.ApiResponse.unauthorized(res);
        return;
    }
    await authService.resendEmailVerification(req.user.userId);
    utils_1.ApiResponse.success(res, null, "Verification email sent");
});
//# sourceMappingURL=auth.controller.js.map