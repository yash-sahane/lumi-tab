import type { UserPublic, TokenPair, AuthResponse } from '../types';
import type { RegisterInput, LoginInput } from '../validations';
/**
 * Register a new user
 */
export declare function register(data: RegisterInput, ipAddress?: string, userAgent?: string): Promise<AuthResponse>;
/**
 * Login user
 */
export declare function login(data: LoginInput, ipAddress?: string, userAgent?: string): Promise<AuthResponse>;
/**
 * Refresh access token
 */
export declare function refreshToken(refreshTokenValue: string): Promise<TokenPair>;
/**
 * Logout user (invalidate refresh token)
 */
export declare function logout(refreshTokenValue: string): Promise<void>;
/**
 * Logout from all devices
 */
export declare function logoutAll(userId: string): Promise<void>;
/**
 * Get current user
 */
export declare function getCurrentUser(userId: string): Promise<UserPublic>;
/**
 * Generate email verification token
 */
export declare function createEmailVerificationToken(_userId: string): Promise<string>;
/**
 * Generate password reset token
 */
export declare function createPasswordResetToken(email: string): Promise<string | null>;
/**
 * Reset password with token
 */
export declare function resetPassword(_token: string, _newPassword: string): Promise<void>;
/**
 * Change password for authenticated user
 */
export declare function changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void>;
//# sourceMappingURL=auth.service.d.ts.map