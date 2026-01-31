import { z } from 'zod';

// ==================== AUTH SCHEMAS ====================

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    ),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    ),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1, 'Token is required'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    ),
});

// ==================== USER SCHEMAS ====================

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  avatarUrl: z.string().url().optional().nullable(),
});

// ==================== CARD SCHEMAS ====================

export const socialLinkSchema = z.object({
  platform: z.string().min(1).max(50),
  url: z.string().url(),
});

export const portfolioItemSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  url: z.string().url().optional(),
  image: z.string().url().optional(),
});

export const profileDataSchema = z.object({
  displayName: z.string().min(1, 'Display name is required').max(100),
  title: z.string().max(100).optional(),
  bio: z.string().max(1000).optional(),
  email: z.string().email('Invalid email'),
  phone: z.string().max(20).optional(),
  website: z.string().url().optional(),
  location: z.string().max(100).optional(),
  company: z.string().max(100).optional(),
  profileImage: z.string().url().optional(),
  socialLinks: z.array(socialLinkSchema).max(10).default([]),
  portfolioItems: z.array(portfolioItemSchema).max(20).default([]),
});

export const styleDataSchema = z.object({
  colorPalette: z.string().default('default'),
  fontFamily: z.string().default('inter'),
  spacingPreset: z.string().default('comfortable'),
  layout: z.string().optional(),
  sections: z.array(z.object({
    id: z.string(),
    type: z.enum(['hero', 'about', 'contact', 'portfolio', 'social', 'cta']),
    visible: z.boolean(),
    order: z.number(),
  })).optional(),
  backgroundImage: z.string().url().optional(),
  customCSS: z.string().max(5000).optional(),
});

export const createCardSchema = z.object({
  templateId: z.string().min(1, 'Template is required'),
  slug: z.string()
    .min(3, 'Slug must be at least 3 characters')
    .max(50, 'Slug must be at most 50 characters')
    .regex(/^[a-z][a-z0-9-]*$/, 'Slug must start with a letter and contain only lowercase letters, numbers, and hyphens')
    .optional(),
  profileData: profileDataSchema,
  styleData: styleDataSchema.optional(),
});

export const updateCardSchema = z.object({
  slug: z.string()
    .min(3, 'Slug must be at least 3 characters')
    .max(50, 'Slug must be at most 50 characters')
    .regex(/^[a-z][a-z0-9-]*$/, 'Slug must start with a letter and contain only lowercase letters, numbers, and hyphens')
    .optional(),
  profileData: profileDataSchema.optional(),
  styleData: styleDataSchema.optional(),
});

// ==================== CUSTOM REQUEST SCHEMAS ====================

export const createCustomRequestSchema = z.object({
  description: z.string().min(10, 'Description must be at least 10 characters').max(2000),
  attachments: z.array(z.object({
    url: z.string().url(),
    filename: z.string(),
  })).max(5).optional(),
  desiredDueDate: z.string().datetime().optional(),
  budget: z.string().max(100).optional(),
  notes: z.string().max(1000).optional(),
});

// ==================== PAGINATION SCHEMAS ====================

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export const idParamSchema = z.object({
  id: z.string().min(1),
});

export const slugParamSchema = z.object({
  slug: z.string().min(1),
});

// Type exports
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CreateCardInput = z.infer<typeof createCardSchema>;
export type UpdateCardInput = z.infer<typeof updateCardSchema>;
export type ProfileDataInput = z.infer<typeof profileDataSchema>;
export type StyleDataInput = z.infer<typeof styleDataSchema>;
export type CreateCustomRequestInput = z.infer<typeof createCustomRequestSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
