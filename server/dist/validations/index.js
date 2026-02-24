"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.slugParamSchema = exports.idParamSchema = exports.paginationSchema = exports.updateTemplateSchema = exports.createTemplateSchema = exports.deliverTemplateSchema = exports.assignRequestSchema = exports.updateCustomRequestSchema = exports.createCustomRequestSchema = exports.updateCardSchema = exports.createCardSchema = exports.styleDataSchema = exports.profileDataSchema = exports.portfolioItemSchema = exports.socialLinkSchema = exports.deleteAccountSchema = exports.updateProfileSchema = exports.changePasswordSchema = exports.verifyEmailSchema = exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.refreshTokenSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
// ==================== AUTH SCHEMAS ====================
exports.registerSchema = zod_1.z.object({
    email: zod_1.z.string().email("Invalid email address"),
    password: zod_1.z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain at least one uppercase letter, one lowercase letter, and one number"),
    name: zod_1.z
        .string()
        .min(2, "Name must be at least 2 characters")
        .max(100)
        .optional(),
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email("Invalid email address"),
    password: zod_1.z.string().min(1, "Password is required"),
});
exports.refreshTokenSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(1, "Refresh token is required"),
});
exports.forgotPasswordSchema = zod_1.z.object({
    email: zod_1.z.string().email("Invalid email address"),
});
exports.resetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string().min(1, "Token is required"),
    password: zod_1.z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain at least one uppercase letter, one lowercase letter, and one number"),
});
exports.verifyEmailSchema = zod_1.z.object({
    token: zod_1.z.string().min(1, "Token is required"),
});
exports.changePasswordSchema = zod_1.z.object({
    currentPassword: zod_1.z.string().min(1, "Current password is required"),
    newPassword: zod_1.z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain at least one uppercase letter, one lowercase letter, and one number"),
});
// ==================== USER SCHEMAS ====================
exports.updateProfileSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(100).optional(),
    avatarUrl: zod_1.z.string().url().optional().nullable(),
});
exports.deleteAccountSchema = zod_1.z.object({
    password: zod_1.z.string().min(1, "Password is required for account deletion"),
});
// ==================== CARD SCHEMAS ====================
// Helper: transform empty string to undefined for optional fields
const optionalString = (maxLen) => {
    const base = maxLen ? zod_1.z.string().max(maxLen) : zod_1.z.string();
    return base.optional().transform((v) => (v === "" ? undefined : v));
};
const optionalUrl = () => zod_1.z
    .string()
    .optional()
    .transform((v) => (v === "" ? undefined : v))
    .pipe(zod_1.z.string().url().optional());
exports.socialLinkSchema = zod_1.z.object({
    platform: zod_1.z.string().min(1).max(50),
    url: zod_1.z.string().url(),
});
exports.portfolioItemSchema = zod_1.z.object({
    id: zod_1.z.string().optional(),
    title: zod_1.z.string().min(1).max(100),
    description: optionalString(500),
    url: optionalUrl(),
    image: optionalUrl(),
});
exports.profileDataSchema = zod_1.z.object({
    displayName: zod_1.z.string().min(1, "Display name is required").max(100),
    title: optionalString(100),
    bio: optionalString(1000),
    email: zod_1.z.string().email("Invalid email"),
    phone: optionalString(20),
    website: optionalUrl(),
    location: optionalString(100),
    company: optionalString(100),
    profileImage: optionalUrl(),
    socialLinks: zod_1.z.array(exports.socialLinkSchema).max(10).default([]),
    portfolioItems: zod_1.z.array(exports.portfolioItemSchema).max(20).default([]),
});
exports.styleDataSchema = zod_1.z.object({
    colorPalette: zod_1.z.string().default("default"),
    fontFamily: zod_1.z.string().default("inter"),
    spacingPreset: zod_1.z.string().default("comfortable"),
    layout: zod_1.z.string().optional(),
    sections: zod_1.z
        .array(zod_1.z.object({
        id: zod_1.z.string(),
        type: zod_1.z.enum([
            "hero",
            "about",
            "contact",
            "portfolio",
            "social",
            "cta",
        ]),
        visible: zod_1.z.boolean(),
        order: zod_1.z.number(),
    }))
        .optional(),
    backgroundImage: zod_1.z.string().url().optional(),
    customCSS: zod_1.z.string().max(5000).optional(),
});
exports.createCardSchema = zod_1.z.object({
    templateId: zod_1.z.string().min(1, "Template is required"),
    slug: zod_1.z
        .string()
        .min(3, "Slug must be at least 3 characters")
        .max(50, "Slug must be at most 50 characters")
        .regex(/^[a-z][a-z0-9-]*$/, "Slug must start with a letter and contain only lowercase letters, numbers, and hyphens")
        .optional(),
    profileData: exports.profileDataSchema,
    styleData: exports.styleDataSchema.optional(),
});
exports.updateCardSchema = zod_1.z.object({
    slug: zod_1.z
        .string()
        .min(3, "Slug must be at least 3 characters")
        .max(50, "Slug must be at most 50 characters")
        .regex(/^[a-z][a-z0-9-]*$/, "Slug must start with a letter and contain only lowercase letters, numbers, and hyphens")
        .optional(),
    profileData: exports.profileDataSchema.optional(),
    styleData: exports.styleDataSchema.optional(),
});
// ==================== CUSTOM REQUEST SCHEMAS ====================
exports.createCustomRequestSchema = zod_1.z.object({
    description: zod_1.z
        .string()
        .min(10, "Description must be at least 10 characters")
        .max(2000),
    attachments: zod_1.z
        .array(zod_1.z.object({
        url: zod_1.z.string().url(),
        filename: zod_1.z.string(),
    }))
        .max(5)
        .optional(),
    desiredDueDate: zod_1.z.string().datetime().optional(),
    budget: zod_1.z.string().max(100).optional(),
    notes: zod_1.z.string().max(1000).optional(),
});
exports.updateCustomRequestSchema = zod_1.z.object({
    status: zod_1.z
        .enum(["PENDING", "ACCEPTED", "IN_PROGRESS", "COMPLETED", "REJECTED"])
        .optional(),
    adminNotes: zod_1.z.string().max(2000).optional(),
});
exports.assignRequestSchema = zod_1.z.object({
    adminId: zod_1.z.string().min(1, "Admin ID is required"),
});
exports.deliverTemplateSchema = zod_1.z.object({
    templateId: zod_1.z.string().min(1, "Template ID is required"),
});
// ==================== TEMPLATE SCHEMAS ====================
const RESERVED_SLUGS = ["featured", "new", "admin", "api", "preview"];
const templateSectionSchema = zod_1.z.object({
    id: zod_1.z.string().min(1),
    type: zod_1.z.enum(["hero", "about", "contact", "portfolio", "social", "cta"]),
    required: zod_1.z.boolean(),
    order: zod_1.z.number().int().nonnegative(),
    config: zod_1.z.record(zod_1.z.string(), zod_1.z.unknown()).default({}),
});
const templateFeaturesSchema = zod_1.z.object({
    allowImageUpload: zod_1.z.boolean(),
    allowSectionReorder: zod_1.z.boolean(),
    allowCustomColors: zod_1.z.boolean(),
    maxPortfolioItems: zod_1.z.number().int().positive().max(50),
});
const templateDefaultStylesSchema = zod_1.z.object({
    colorPalette: zod_1.z.string().min(1),
    fontFamily: zod_1.z.string().min(1),
    spacing: zod_1.z.string().min(1),
    borderRadius: zod_1.z.string().min(1),
});
const templateDataSchema = zod_1.z.object({
    layout: zod_1.z.enum(["single-column", "two-column", "hero-centered", "minimal"]),
    sections: zod_1.z.array(templateSectionSchema).min(1),
    defaultStyles: templateDefaultStylesSchema,
    features: templateFeaturesSchema,
});
exports.createTemplateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, "Name must be at least 2 characters").max(100),
    slug: zod_1.z
        .string()
        .min(3, "Slug must be at least 3 characters")
        .max(50)
        .regex(/^[a-z][a-z0-9-]*$/, "Slug must start with a letter and contain only lowercase letters, numbers, and hyphens")
        .refine((s) => !RESERVED_SLUGS.includes(s), {
        message: "This slug is reserved",
    }),
    description: zod_1.z.string().max(500).optional(),
    thumbnailUrl: zod_1.z.string().url("Invalid thumbnail URL"),
    previewUrl: zod_1.z.string().url().optional().nullable(),
    templateData: templateDataSchema,
    planRequired: zod_1.z.enum(["BASIC", "PRO", "CUSTOM"]),
    isActive: zod_1.z.boolean().optional(),
    isFeatured: zod_1.z.boolean().optional(),
    sortOrder: zod_1.z.number().int().nonnegative().optional(),
});
exports.updateTemplateSchema = exports.createTemplateSchema.partial();
// ==================== PAGINATION SCHEMAS ====================
exports.paginationSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(20),
});
exports.idParamSchema = zod_1.z.object({
    id: zod_1.z.string().min(1),
});
exports.slugParamSchema = zod_1.z.object({
    slug: zod_1.z.string().min(1),
});
//# sourceMappingURL=index.js.map