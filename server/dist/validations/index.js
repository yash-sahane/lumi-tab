"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.slugParamSchema = exports.idParamSchema = exports.paginationSchema = exports.createCustomRequestSchema = exports.updateCardSchema = exports.createCardSchema = exports.styleDataSchema = exports.profileDataSchema = exports.portfolioItemSchema = exports.socialLinkSchema = exports.updateProfileSchema = exports.changePasswordSchema = exports.verifyEmailSchema = exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.refreshTokenSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
// ==================== AUTH SCHEMAS ====================
exports.registerSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one uppercase letter, one lowercase letter, and one number'),
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters').max(100).optional(),
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(1, 'Password is required'),
});
exports.refreshTokenSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(1, 'Refresh token is required'),
});
exports.forgotPasswordSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
});
exports.resetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string().min(1, 'Token is required'),
    password: zod_1.z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one uppercase letter, one lowercase letter, and one number'),
});
exports.verifyEmailSchema = zod_1.z.object({
    token: zod_1.z.string().min(1, 'Token is required'),
});
exports.changePasswordSchema = zod_1.z.object({
    currentPassword: zod_1.z.string().min(1, 'Current password is required'),
    newPassword: zod_1.z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one uppercase letter, one lowercase letter, and one number'),
});
// ==================== USER SCHEMAS ====================
exports.updateProfileSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(100).optional(),
    avatarUrl: zod_1.z.string().url().optional().nullable(),
});
// ==================== CARD SCHEMAS ====================
exports.socialLinkSchema = zod_1.z.object({
    platform: zod_1.z.string().min(1).max(50),
    url: zod_1.z.string().url(),
});
exports.portfolioItemSchema = zod_1.z.object({
    id: zod_1.z.string().optional(),
    title: zod_1.z.string().min(1).max(100),
    description: zod_1.z.string().max(500).optional(),
    url: zod_1.z.string().url().optional(),
    image: zod_1.z.string().url().optional(),
});
exports.profileDataSchema = zod_1.z.object({
    displayName: zod_1.z.string().min(1, 'Display name is required').max(100),
    title: zod_1.z.string().max(100).optional(),
    bio: zod_1.z.string().max(1000).optional(),
    email: zod_1.z.string().email('Invalid email'),
    phone: zod_1.z.string().max(20).optional(),
    website: zod_1.z.string().url().optional(),
    location: zod_1.z.string().max(100).optional(),
    company: zod_1.z.string().max(100).optional(),
    profileImage: zod_1.z.string().url().optional(),
    socialLinks: zod_1.z.array(exports.socialLinkSchema).max(10).default([]),
    portfolioItems: zod_1.z.array(exports.portfolioItemSchema).max(20).default([]),
});
exports.styleDataSchema = zod_1.z.object({
    colorPalette: zod_1.z.string().default('default'),
    fontFamily: zod_1.z.string().default('inter'),
    spacingPreset: zod_1.z.string().default('comfortable'),
    layout: zod_1.z.string().optional(),
    sections: zod_1.z.array(zod_1.z.object({
        id: zod_1.z.string(),
        type: zod_1.z.enum(['hero', 'about', 'contact', 'portfolio', 'social', 'cta']),
        visible: zod_1.z.boolean(),
        order: zod_1.z.number(),
    })).optional(),
    backgroundImage: zod_1.z.string().url().optional(),
    customCSS: zod_1.z.string().max(5000).optional(),
});
exports.createCardSchema = zod_1.z.object({
    templateId: zod_1.z.string().min(1, 'Template is required'),
    slug: zod_1.z.string()
        .min(3, 'Slug must be at least 3 characters')
        .max(50, 'Slug must be at most 50 characters')
        .regex(/^[a-z][a-z0-9-]*$/, 'Slug must start with a letter and contain only lowercase letters, numbers, and hyphens')
        .optional(),
    profileData: exports.profileDataSchema,
    styleData: exports.styleDataSchema.optional(),
});
exports.updateCardSchema = zod_1.z.object({
    slug: zod_1.z.string()
        .min(3, 'Slug must be at least 3 characters')
        .max(50, 'Slug must be at most 50 characters')
        .regex(/^[a-z][a-z0-9-]*$/, 'Slug must start with a letter and contain only lowercase letters, numbers, and hyphens')
        .optional(),
    profileData: exports.profileDataSchema.optional(),
    styleData: exports.styleDataSchema.optional(),
});
// ==================== CUSTOM REQUEST SCHEMAS ====================
exports.createCustomRequestSchema = zod_1.z.object({
    description: zod_1.z.string().min(10, 'Description must be at least 10 characters').max(2000),
    attachments: zod_1.z.array(zod_1.z.object({
        url: zod_1.z.string().url(),
        filename: zod_1.z.string(),
    })).max(5).optional(),
    desiredDueDate: zod_1.z.string().datetime().optional(),
    budget: zod_1.z.string().max(100).optional(),
    notes: zod_1.z.string().max(1000).optional(),
});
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