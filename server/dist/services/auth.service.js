"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.refreshToken = refreshToken;
exports.logout = logout;
exports.logoutAll = logoutAll;
exports.getCurrentUser = getCurrentUser;
exports.createEmailVerificationToken = createEmailVerificationToken;
exports.createPasswordResetToken = createPasswordResetToken;
exports.resetPassword = resetPassword;
exports.changePassword = changePassword;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const crypto_1 = __importDefault(require("crypto"));
const config_1 = require("../config");
const middleware_1 = require("../middleware");
const errorHandler_1 = require("../middleware/errorHandler");
const SALT_ROUNDS = 12;
/**
 * Hash a password
 */
async function hashPassword(password) {
    return bcryptjs_1.default.hash(password, SALT_ROUNDS);
}
/**
 * Compare password with hash
 */
async function comparePassword(password, hash) {
    return bcryptjs_1.default.compare(password, hash);
}
/**
 * Transform user to public format
 */
function toPublicUser(user) {
    return {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        role: user.role,
        planType: user.planType,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
    };
}
/**
 * Register a new user
 */
async function register(data, ipAddress, userAgent) {
    // Check if user already exists
    const existingUser = await config_1.prisma.user.findUnique({
        where: { email: data.email.toLowerCase() },
    });
    if (existingUser) {
        throw errorHandler_1.HttpError.conflict('A user with this email already exists');
    }
    // Hash password
    const passwordHash = await hashPassword(data.password);
    // Create user
    const user = await config_1.prisma.user.create({
        data: {
            email: data.email.toLowerCase(),
            passwordHash,
            name: data.name,
        },
        select: {
            id: true,
            email: true,
            name: true,
            avatarUrl: true,
            role: true,
            planType: true,
            emailVerified: true,
            createdAt: true,
        },
    });
    // Generate tokens
    const tokens = (0, middleware_1.generateTokens)({
        id: user.id,
        email: user.email,
        role: user.role,
    });
    // Store refresh token session
    await config_1.prisma.session.create({
        data: {
            userId: user.id,
            refreshToken: tokens.refreshToken,
            ipAddress,
            userAgent,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        },
    });
    return {
        user: toPublicUser(user),
        tokens,
    };
}
/**
 * Login user
 */
async function login(data, ipAddress, userAgent) {
    // Find user by email
    const user = await config_1.prisma.user.findUnique({
        where: { email: data.email.toLowerCase() },
        select: {
            id: true,
            email: true,
            name: true,
            avatarUrl: true,
            role: true,
            planType: true,
            emailVerified: true,
            createdAt: true,
            passwordHash: true,
            deletedAt: true,
        },
    });
    if (!user || user.deletedAt) {
        throw errorHandler_1.HttpError.unauthorized('Invalid email or password');
    }
    if (!user.passwordHash) {
        throw errorHandler_1.HttpError.unauthorized('Please use social login for this account');
    }
    // Verify password
    const isValidPassword = await comparePassword(data.password, user.passwordHash);
    if (!isValidPassword) {
        throw errorHandler_1.HttpError.unauthorized('Invalid email or password');
    }
    // Generate tokens
    const tokens = (0, middleware_1.generateTokens)({
        id: user.id,
        email: user.email,
        role: user.role,
    });
    // Store refresh token session
    await config_1.prisma.session.create({
        data: {
            userId: user.id,
            refreshToken: tokens.refreshToken,
            ipAddress,
            userAgent,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        },
    });
    return {
        user: toPublicUser(user),
        tokens,
    };
}
/**
 * Refresh access token
 */
async function refreshToken(refreshTokenValue) {
    // Verify the refresh token (validates signature)
    (0, middleware_1.verifyRefreshToken)(refreshTokenValue);
    // Find the session
    const session = await config_1.prisma.session.findUnique({
        where: { refreshToken: refreshTokenValue },
        include: {
            user: {
                select: {
                    id: true,
                    email: true,
                    role: true,
                    deletedAt: true,
                },
            },
        },
    });
    if (!session || session.expiresAt < new Date()) {
        throw errorHandler_1.HttpError.unauthorized('Invalid or expired refresh token');
    }
    if (!session.user || session.user.deletedAt) {
        throw errorHandler_1.HttpError.unauthorized('User not found');
    }
    // Generate new tokens
    const tokens = (0, middleware_1.generateTokens)({
        id: session.user.id,
        email: session.user.email,
        role: session.user.role,
    });
    // Update session with new refresh token
    await config_1.prisma.session.update({
        where: { id: session.id },
        data: {
            refreshToken: tokens.refreshToken,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
    });
    return tokens;
}
/**
 * Logout user (invalidate refresh token)
 */
async function logout(refreshTokenValue) {
    await config_1.prisma.session.deleteMany({
        where: { refreshToken: refreshTokenValue },
    });
}
/**
 * Logout from all devices
 */
async function logoutAll(userId) {
    await config_1.prisma.session.deleteMany({
        where: { userId },
    });
}
/**
 * Get current user
 */
async function getCurrentUser(userId) {
    const user = await config_1.prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            email: true,
            name: true,
            avatarUrl: true,
            role: true,
            planType: true,
            emailVerified: true,
            createdAt: true,
        },
    });
    if (!user) {
        throw errorHandler_1.HttpError.notFound('User not found');
    }
    return toPublicUser(user);
}
/**
 * Generate email verification token
 */
async function createEmailVerificationToken(_userId) {
    const token = crypto_1.default.randomBytes(32).toString('hex');
    // In a real app, store this token with expiry in database
    // For now, we'll use JWT or a simple approach
    return token;
}
/**
 * Generate password reset token
 */
async function createPasswordResetToken(email) {
    const user = await config_1.prisma.user.findUnique({
        where: { email: email.toLowerCase() },
    });
    if (!user) {
        // Don't reveal if user exists
        return null;
    }
    const token = crypto_1.default.randomBytes(32).toString('hex');
    // In a real app, store this token with expiry in database
    return token;
}
/**
 * Reset password with token
 */
async function resetPassword(_token, _newPassword) {
    // In a real app, validate token from database
    // For now, throw not implemented
    throw errorHandler_1.HttpError.badRequest('Password reset not fully implemented yet');
}
/**
 * Change password for authenticated user
 */
async function changePassword(userId, currentPassword, newPassword) {
    const user = await config_1.prisma.user.findUnique({
        where: { id: userId },
        select: { passwordHash: true },
    });
    if (!user || !user.passwordHash) {
        throw errorHandler_1.HttpError.badRequest('Cannot change password for this account');
    }
    const isValid = await comparePassword(currentPassword, user.passwordHash);
    if (!isValid) {
        throw errorHandler_1.HttpError.unauthorized('Current password is incorrect');
    }
    const newHash = await hashPassword(newPassword);
    await config_1.prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newHash },
    });
    // Invalidate all sessions except current
    await config_1.prisma.session.deleteMany({
        where: { userId },
    });
}
//# sourceMappingURL=auth.service.js.map