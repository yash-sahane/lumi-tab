import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '../config';
import { generateTokens, verifyRefreshToken } from '../middleware';
import { HttpError } from '../middleware/errorHandler';
import type { UserPublic, TokenPair, AuthResponse } from '../types';
import type { RegisterInput, LoginInput } from '../validations';

const SALT_ROUNDS = 12;

/**
 * Hash a password
 */
async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Compare password with hash
 */
async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Transform user to public format
 */
function toPublicUser(user: {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: string;
  planType: string;
  emailVerified: boolean;
  createdAt: Date;
}): UserPublic {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    role: user.role as UserPublic['role'],
    planType: user.planType as UserPublic['planType'],
    emailVerified: user.emailVerified,
    createdAt: user.createdAt,
  };
}

/**
 * Register a new user
 */
export async function register(
  data: RegisterInput,
  ipAddress?: string,
  userAgent?: string
): Promise<AuthResponse> {
  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email.toLowerCase() },
  });

  if (existingUser) {
    throw HttpError.conflict('A user with this email already exists');
  }

  // Hash password
  const passwordHash = await hashPassword(data.password);

  // Create user
  const user = await prisma.user.create({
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
  const tokens = generateTokens({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  // Store refresh token session
  await prisma.session.create({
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
export async function login(
  data: LoginInput,
  ipAddress?: string,
  userAgent?: string
): Promise<AuthResponse> {
  // Find user by email
  const user = await prisma.user.findUnique({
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
    throw HttpError.unauthorized('Invalid email or password');
  }

  if (!user.passwordHash) {
    throw HttpError.unauthorized('Please use social login for this account');
  }

  // Verify password
  const isValidPassword = await comparePassword(data.password, user.passwordHash);
  if (!isValidPassword) {
    throw HttpError.unauthorized('Invalid email or password');
  }

  // Generate tokens
  const tokens = generateTokens({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  // Store refresh token session
  await prisma.session.create({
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
export async function refreshToken(refreshTokenValue: string): Promise<TokenPair> {
  // Verify the refresh token (validates signature)
  verifyRefreshToken(refreshTokenValue);

  // Find the session
  const session = await prisma.session.findUnique({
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
    throw HttpError.unauthorized('Invalid or expired refresh token');
  }

  if (!session.user || session.user.deletedAt) {
    throw HttpError.unauthorized('User not found');
  }

  // Generate new tokens
  const tokens = generateTokens({
    id: session.user.id,
    email: session.user.email,
    role: session.user.role,
  });

  // Update session with new refresh token
  await prisma.session.update({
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
export async function logout(refreshTokenValue: string): Promise<void> {
  await prisma.session.deleteMany({
    where: { refreshToken: refreshTokenValue },
  });
}

/**
 * Logout from all devices
 */
export async function logoutAll(userId: string): Promise<void> {
  await prisma.session.deleteMany({
    where: { userId },
  });
}

/**
 * Get current user
 */
export async function getCurrentUser(userId: string): Promise<UserPublic> {
  const user = await prisma.user.findUnique({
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
    throw HttpError.notFound('User not found');
  }

  return toPublicUser(user);
}

/**
 * Generate email verification token
 */
export async function createEmailVerificationToken(_userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex');
  // In a real app, store this token with expiry in database
  // For now, we'll use JWT or a simple approach
  return token;
}

/**
 * Generate password reset token
 */
export async function createPasswordResetToken(email: string): Promise<string | null> {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!user) {
    // Don't reveal if user exists
    return null;
  }

  const token = crypto.randomBytes(32).toString('hex');
  // In a real app, store this token with expiry in database
  return token;
}

/**
 * Reset password with token
 */
export async function resetPassword(_token: string, _newPassword: string): Promise<void> {
  // In a real app, validate token from database
  // For now, throw not implemented
  throw HttpError.badRequest('Password reset not fully implemented yet');
}

/**
 * Change password for authenticated user
 */
export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true },
  });

  if (!user || !user.passwordHash) {
    throw HttpError.badRequest('Cannot change password for this account');
  }

  const isValid = await comparePassword(currentPassword, user.passwordHash);
  if (!isValid) {
    throw HttpError.unauthorized('Current password is incorrect');
  }

  const newHash = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: newHash },
  });

  // Invalidate all sessions except current
  await prisma.session.deleteMany({
    where: { userId },
  });
}
