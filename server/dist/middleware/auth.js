"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyRefreshToken = exports.generateTokens = exports.requireRole = exports.requireAdmin = exports.optionalAuth = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../config");
const utils_1 = require("../utils");
const client_1 = require("@prisma/client");
/**
 * Verify JWT access token and attach user to request
 */
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            utils_1.ApiResponse.unauthorized(res, 'No token provided');
            return;
        }
        const token = authHeader.split(' ')[1];
        if (!token) {
            utils_1.ApiResponse.unauthorized(res, 'No token provided');
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, config_1.env.jwt.accessSecret);
        // Check if user still exists
        const user = await config_1.prisma.user.findUnique({
            where: { id: decoded.userId },
            select: { id: true, email: true, role: true, deletedAt: true },
        });
        if (!user || user.deletedAt) {
            utils_1.ApiResponse.unauthorized(res, 'User not found');
            return;
        }
        req.user = {
            userId: user.id,
            email: user.email,
            role: user.role,
        };
        next();
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
            utils_1.ApiResponse.unauthorized(res, 'Token has expired');
            return;
        }
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            utils_1.ApiResponse.unauthorized(res, 'Invalid token');
            return;
        }
        next(error);
    }
};
exports.authenticate = authenticate;
/**
 * Optional authentication - doesn't fail if no token
 */
const optionalAuth = async (req, _res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            return next();
        }
        const token = authHeader.split(' ')[1];
        if (!token) {
            return next();
        }
        const decoded = jsonwebtoken_1.default.verify(token, config_1.env.jwt.accessSecret);
        const user = await config_1.prisma.user.findUnique({
            where: { id: decoded.userId },
            select: { id: true, email: true, role: true, deletedAt: true },
        });
        if (user && !user.deletedAt) {
            req.user = {
                userId: user.id,
                email: user.email,
                role: user.role,
            };
        }
        next();
    }
    catch {
        // Silently continue without user
        next();
    }
};
exports.optionalAuth = optionalAuth;
/**
 * Require admin role
 */
const requireAdmin = (req, res, next) => {
    if (!req.user) {
        utils_1.ApiResponse.unauthorized(res, 'Authentication required');
        return;
    }
    if (req.user.role !== client_1.UserRole.ADMIN) {
        utils_1.ApiResponse.forbidden(res, 'Admin access required');
        return;
    }
    next();
};
exports.requireAdmin = requireAdmin;
/**
 * Require specific roles
 */
const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            utils_1.ApiResponse.unauthorized(res, 'Authentication required');
            return;
        }
        if (!roles.includes(req.user.role)) {
            utils_1.ApiResponse.forbidden(res, 'Insufficient permissions');
            return;
        }
        next();
    };
};
exports.requireRole = requireRole;
/**
 * Generate JWT tokens
 */
const generateTokens = (user) => {
    const payload = {
        userId: user.id,
        email: user.email,
        role: user.role,
    };
    const accessToken = jsonwebtoken_1.default.sign(payload, config_1.env.jwt.accessSecret, {
        expiresIn: config_1.env.jwt.accessExpiresIn,
    });
    const refreshToken = jsonwebtoken_1.default.sign(payload, config_1.env.jwt.refreshSecret, {
        expiresIn: config_1.env.jwt.refreshExpiresIn,
    });
    return { accessToken, refreshToken };
};
exports.generateTokens = generateTokens;
/**
 * Verify refresh token
 */
const verifyRefreshToken = (token) => {
    return jsonwebtoken_1.default.verify(token, config_1.env.jwt.refreshSecret);
};
exports.verifyRefreshToken = verifyRefreshToken;
//# sourceMappingURL=auth.js.map