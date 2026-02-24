import { z } from "zod";

// ==================== AUTH SCHEMAS ====================

export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number",
    ),
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100)
    .optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token is required"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number",
    ),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1, "Token is required"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number",
    ),
});

// ==================== USER SCHEMAS ====================

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  avatarUrl: z.string().url().optional().nullable(),
});

export const deleteAccountSchema = z.object({
  password: z.string().min(1, "Password is required for account deletion"),
});

// ==================== CARD SCHEMAS ====================

// Helper: transform empty string to undefined for optional fields
const optionalString = (maxLen?: number) => {
  const base = maxLen ? z.string().max(maxLen) : z.string();
  return base.optional().transform((v) => (v === "" ? undefined : v));
};

const optionalUrl = () =>
  z
    .string()
    .optional()
    .transform((v) => (v === "" ? undefined : v))
    .pipe(z.string().url().optional());

export const socialLinkSchema = z.object({
  platform: z.string().min(1).max(50),
  url: z.string().url(),
});

export const portfolioItemSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1).max(100),
  description: optionalString(500),
  url: optionalUrl(),
  image: optionalUrl(),
});

export const profileDataSchema = z.object({
  displayName: z.string().min(1, "Display name is required").max(100),
  title: optionalString(100),
  bio: optionalString(1000),
  email: z.string().email("Invalid email"),
  phone: optionalString(20),
  website: optionalUrl(),
  location: optionalString(100),
  company: optionalString(100),
  profileImage: optionalUrl(),
  socialLinks: z.array(socialLinkSchema).max(10).default([]),
  portfolioItems: z.array(portfolioItemSchema).max(20).default([]),
});

export const styleDataSchema = z.object({
  colorPalette: z.string().default("default"),
  fontFamily: z.string().default("inter"),
  spacingPreset: z.string().default("comfortable"),
  layout: z.string().optional(),
  sections: z
    .array(
      z.object({
        id: z.string(),
        type: z.enum([
          "hero",
          "about",
          "contact",
          "portfolio",
          "social",
          "cta",
        ]),
        visible: z.boolean(),
        order: z.number(),
      }),
    )
    .optional(),
  backgroundImage: z.string().url().optional(),
  customCSS: z.string().max(5000).optional(),
});

export const createCardSchema = z.object({
  templateId: z.string().min(1, "Template is required"),
  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters")
    .max(50, "Slug must be at most 50 characters")
    .regex(
      /^[a-z][a-z0-9-]*$/,
      "Slug must start with a letter and contain only lowercase letters, numbers, and hyphens",
    )
    .optional(),
  profileData: profileDataSchema,
  styleData: styleDataSchema.optional(),
});

export const updateCardSchema = z.object({
  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters")
    .max(50, "Slug must be at most 50 characters")
    .regex(
      /^[a-z][a-z0-9-]*$/,
      "Slug must start with a letter and contain only lowercase letters, numbers, and hyphens",
    )
    .optional(),
  profileData: profileDataSchema.optional(),
  styleData: styleDataSchema.optional(),
});

// ==================== CUSTOM REQUEST SCHEMAS ====================

export const createCustomRequestSchema = z.object({
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(2000),
  attachments: z
    .array(
      z.object({
        url: z.string().url(),
        filename: z.string(),
      }),
    )
    .max(5)
    .optional(),
  desiredDueDate: z.string().datetime().optional(),
  budget: z.string().max(100).optional(),
  notes: z.string().max(1000).optional(),
});

export const updateCustomRequestSchema = z.object({
  status: z
    .enum(["PENDING", "ACCEPTED", "IN_PROGRESS", "COMPLETED", "REJECTED"])
    .optional(),
  adminNotes: z.string().max(2000).optional(),
});

export const assignRequestSchema = z.object({
  adminId: z.string().min(1, "Admin ID is required"),
});

export const deliverTemplateSchema = z.object({
  templateId: z.string().min(1, "Template ID is required"),
});

// ==================== TEMPLATE SCHEMAS ====================

const RESERVED_SLUGS = ["featured", "new", "admin", "api", "preview"];

const templateSectionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["hero", "about", "contact", "portfolio", "social", "cta"]),
  required: z.boolean(),
  order: z.number().int().nonnegative(),
  config: z.record(z.string(), z.unknown()).default({}),
});

const templateFeaturesSchema = z.object({
  allowImageUpload: z.boolean(),
  allowSectionReorder: z.boolean(),
  allowCustomColors: z.boolean(),
  maxPortfolioItems: z.number().int().positive().max(50),
});

const templateDefaultStylesSchema = z.object({
  colorPalette: z.string().min(1),
  fontFamily: z.string().min(1),
  spacing: z.string().min(1),
  borderRadius: z.string().min(1),
});

const templateDataSchema = z.object({
  layout: z.enum(["single-column", "two-column", "hero-centered", "minimal"]),
  sections: z.array(templateSectionSchema).min(1),
  defaultStyles: templateDefaultStylesSchema,
  features: templateFeaturesSchema,
});

export const createTemplateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters")
    .max(50)
    .regex(
      /^[a-z][a-z0-9-]*$/,
      "Slug must start with a letter and contain only lowercase letters, numbers, and hyphens",
    )
    .refine((s) => !RESERVED_SLUGS.includes(s), {
      message: "This slug is reserved",
    }),
  description: z.string().max(500).optional(),
  thumbnailUrl: z.string().url("Invalid thumbnail URL"),
  previewUrl: z.string().url().optional().nullable(),
  templateData: templateDataSchema,
  planRequired: z.enum(["BASIC", "PRO", "CUSTOM"]),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.number().int().nonnegative().optional(),
});

export const updateTemplateSchema = createTemplateSchema.partial();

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
export type CreateCustomRequestInput = z.infer<
  typeof createCustomRequestSchema
>;
export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
