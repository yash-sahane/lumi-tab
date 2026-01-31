import { Request, Response, NextFunction } from 'express';
import { UserRole } from '@prisma/client';
export interface JwtPayload {
    userId: string;
    email: string;
    role: UserRole;
    iat?: number;
    exp?: number;
}
export interface AuthenticatedRequest extends Request {
    user?: JwtPayload;
    impersonator?: JwtPayload;
}
/**
 * Verify JWT access token and attach user to request
 */
export declare const authenticate: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
/**
 * Optional authentication - doesn't fail if no token
 */
export declare const optionalAuth: (req: AuthenticatedRequest, _res: Response, next: NextFunction) => Promise<void>;
/**
 * Require admin role
 */
export declare const requireAdmin: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
/**
 * Require specific roles
 */
export declare const requireRole: (...roles: UserRole[]) => (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
/**
 * Generate JWT tokens
 */
export declare const generateTokens: (user: {
    id: string;
    email: string;
    role: UserRole;
}) => {
    accessToken: string;
    refreshToken: string;
};
/**
 * Verify refresh token
 */
export declare const verifyRefreshToken: (token: string) => JwtPayload;
//# sourceMappingURL=auth.d.ts.map