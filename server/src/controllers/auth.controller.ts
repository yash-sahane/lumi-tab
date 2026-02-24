import { Response } from "express";
import { AuthenticatedRequest } from "../middleware";
import { ApiResponse, asyncHandler } from "../utils";
import * as authService from "../services/auth.service";
import type {
  RegisterInput,
  LoginInput,
  RefreshTokenInput,
  ChangePasswordInput,
} from "../validations";

/**
 * POST /auth/register
 */
export const register = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const data = req.body as RegisterInput;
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

    ApiResponse.created(
      res,
      {
        user: result.user,
        accessToken: result.tokens.accessToken,
      },
      "Registration successful",
    );
  },
);

/**
 * POST /auth/login
 */
export const login = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const data = req.body as LoginInput;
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

    ApiResponse.success(
      res,
      {
        user: result.user,
        accessToken: result.tokens.accessToken,
      },
      "Login successful",
    );
  },
);

/**
 * POST /auth/refresh-token
 */
export const refreshToken = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    // Get refresh token from cookie or body
    const refreshTokenValue =
      req.cookies?.refreshToken ||
      (req.body as RefreshTokenInput)?.refreshToken;

    if (!refreshTokenValue) {
      ApiResponse.unauthorized(res, "Refresh token required");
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

    ApiResponse.success(res, {
      accessToken: tokens.accessToken,
    });
  },
);

/**
 * POST /auth/logout
 */
export const logout = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const refreshTokenValue = req.cookies?.refreshToken;

    if (refreshTokenValue) {
      await authService.logout(refreshTokenValue);
    }

    // Clear the cookie
    res.clearCookie("refreshToken");

    ApiResponse.success(res, null, "Logged out successfully");
  },
);

/**
 * POST /auth/logout-all
 */
export const logoutAll = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      ApiResponse.unauthorized(res);
      return;
    }

    await authService.logoutAll(req.user.userId);

    // Clear the cookie
    res.clearCookie("refreshToken");

    ApiResponse.success(res, null, "Logged out from all devices");
  },
);

/**
 * GET /auth/me
 */
export const me = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      ApiResponse.unauthorized(res);
      return;
    }

    const user = await authService.getCurrentUser(req.user.userId);
    ApiResponse.success(res, user);
  },
);

/**
 * POST /auth/forgot-password
 */
export const forgotPassword = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { email } = req.body;

    // Always return success to prevent email enumeration
    await authService.createPasswordResetToken(email);

    ApiResponse.success(
      res,
      null,
      "If an account with that email exists, we sent a password reset link",
    );
  },
);

/**
 * POST /auth/reset-password
 */
export const resetPassword = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { token, password } = req.body;

    await authService.resetPassword(token, password);

    ApiResponse.success(res, null, "Password reset successful");
  },
);

/**
 * POST /auth/change-password
 */
export const changePassword = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      ApiResponse.unauthorized(res);
      return;
    }

    const { currentPassword, newPassword } = req.body as ChangePasswordInput;

    await authService.changePassword(
      req.user.userId,
      currentPassword,
      newPassword,
    );

    // Clear the cookie since all sessions are invalidated
    res.clearCookie("refreshToken");

    ApiResponse.success(
      res,
      null,
      "Password changed successfully. Please log in again.",
    );
  },
);

/**
 * POST /auth/verify-email
 */
export const verifyEmail = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { token } = req.body;

    if (!token) {
      ApiResponse.badRequest(res, "Verification token is required");
      return;
    }

    await authService.verifyEmail(token);

    ApiResponse.success(res, null, "Email verified successfully");
  },
);

/**
 * POST /auth/resend-verification
 */
export const resendVerification = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      ApiResponse.unauthorized(res);
      return;
    }

    await authService.resendEmailVerification(req.user.userId);

    ApiResponse.success(res, null, "Verification email sent");
  },
);
