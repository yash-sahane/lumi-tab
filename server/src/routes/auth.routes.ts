import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import {
  authenticate,
  authLimiter,
  strictLimiter,
  validate,
} from "../middleware";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  verifyEmailSchema,
} from "../validations";

const router = Router();

// Public routes with rate limiting
router.post(
  "/register",
  authLimiter,
  validate(registerSchema),
  authController.register,
);

router.post("/login", authLimiter, validate(loginSchema), authController.login);

router.post("/refresh-token", authController.refreshToken);

router.post("/logout", authController.logout);

router.post(
  "/forgot-password",
  strictLimiter,
  validate(forgotPasswordSchema),
  authController.forgotPassword,
);

router.post(
  "/reset-password",
  strictLimiter,
  validate(resetPasswordSchema),
  authController.resetPassword,
);

// Email verification (public)
router.post(
  "/verify-email",
  strictLimiter,
  validate(verifyEmailSchema),
  authController.verifyEmail,
);

// Protected routes
router.get("/me", authenticate, authController.me);

router.post("/logout-all", authenticate, authController.logoutAll);

router.post(
  "/change-password",
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword,
);

// Resend email verification (protected)
router.post(
  "/resend-verification",
  authenticate,
  strictLimiter,
  authController.resendVerification,
);

export default router;
