import { z } from 'zod';
export declare const registerSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    name: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, z.core.$strip>;
export declare const refreshTokenSchema: z.ZodObject<{
    refreshToken: z.ZodString;
}, z.core.$strip>;
export declare const forgotPasswordSchema: z.ZodObject<{
    email: z.ZodString;
}, z.core.$strip>;
export declare const resetPasswordSchema: z.ZodObject<{
    token: z.ZodString;
    password: z.ZodString;
}, z.core.$strip>;
export declare const verifyEmailSchema: z.ZodObject<{
    token: z.ZodString;
}, z.core.$strip>;
export declare const changePasswordSchema: z.ZodObject<{
    currentPassword: z.ZodString;
    newPassword: z.ZodString;
}, z.core.$strip>;
export declare const updateProfileSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    avatarUrl: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, z.core.$strip>;
export declare const socialLinkSchema: z.ZodObject<{
    platform: z.ZodString;
    url: z.ZodString;
}, z.core.$strip>;
export declare const portfolioItemSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodString>;
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    url: z.ZodOptional<z.ZodString>;
    image: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const profileDataSchema: z.ZodObject<{
    displayName: z.ZodString;
    title: z.ZodOptional<z.ZodString>;
    bio: z.ZodOptional<z.ZodString>;
    email: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
    website: z.ZodOptional<z.ZodString>;
    location: z.ZodOptional<z.ZodString>;
    company: z.ZodOptional<z.ZodString>;
    profileImage: z.ZodOptional<z.ZodString>;
    socialLinks: z.ZodDefault<z.ZodArray<z.ZodObject<{
        platform: z.ZodString;
        url: z.ZodString;
    }, z.core.$strip>>>;
    portfolioItems: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodOptional<z.ZodString>;
        title: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
        url: z.ZodOptional<z.ZodString>;
        image: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export declare const styleDataSchema: z.ZodObject<{
    colorPalette: z.ZodDefault<z.ZodString>;
    fontFamily: z.ZodDefault<z.ZodString>;
    spacingPreset: z.ZodDefault<z.ZodString>;
    layout: z.ZodOptional<z.ZodString>;
    sections: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<{
            hero: "hero";
            about: "about";
            contact: "contact";
            portfolio: "portfolio";
            social: "social";
            cta: "cta";
        }>;
        visible: z.ZodBoolean;
        order: z.ZodNumber;
    }, z.core.$strip>>>;
    backgroundImage: z.ZodOptional<z.ZodString>;
    customCSS: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const createCardSchema: z.ZodObject<{
    templateId: z.ZodString;
    slug: z.ZodOptional<z.ZodString>;
    profileData: z.ZodObject<{
        displayName: z.ZodString;
        title: z.ZodOptional<z.ZodString>;
        bio: z.ZodOptional<z.ZodString>;
        email: z.ZodString;
        phone: z.ZodOptional<z.ZodString>;
        website: z.ZodOptional<z.ZodString>;
        location: z.ZodOptional<z.ZodString>;
        company: z.ZodOptional<z.ZodString>;
        profileImage: z.ZodOptional<z.ZodString>;
        socialLinks: z.ZodDefault<z.ZodArray<z.ZodObject<{
            platform: z.ZodString;
            url: z.ZodString;
        }, z.core.$strip>>>;
        portfolioItems: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodOptional<z.ZodString>;
            title: z.ZodString;
            description: z.ZodOptional<z.ZodString>;
            url: z.ZodOptional<z.ZodString>;
            image: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
    }, z.core.$strip>;
    styleData: z.ZodOptional<z.ZodObject<{
        colorPalette: z.ZodDefault<z.ZodString>;
        fontFamily: z.ZodDefault<z.ZodString>;
        spacingPreset: z.ZodDefault<z.ZodString>;
        layout: z.ZodOptional<z.ZodString>;
        sections: z.ZodOptional<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            type: z.ZodEnum<{
                hero: "hero";
                about: "about";
                contact: "contact";
                portfolio: "portfolio";
                social: "social";
                cta: "cta";
            }>;
            visible: z.ZodBoolean;
            order: z.ZodNumber;
        }, z.core.$strip>>>;
        backgroundImage: z.ZodOptional<z.ZodString>;
        customCSS: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const updateCardSchema: z.ZodObject<{
    slug: z.ZodOptional<z.ZodString>;
    profileData: z.ZodOptional<z.ZodObject<{
        displayName: z.ZodString;
        title: z.ZodOptional<z.ZodString>;
        bio: z.ZodOptional<z.ZodString>;
        email: z.ZodString;
        phone: z.ZodOptional<z.ZodString>;
        website: z.ZodOptional<z.ZodString>;
        location: z.ZodOptional<z.ZodString>;
        company: z.ZodOptional<z.ZodString>;
        profileImage: z.ZodOptional<z.ZodString>;
        socialLinks: z.ZodDefault<z.ZodArray<z.ZodObject<{
            platform: z.ZodString;
            url: z.ZodString;
        }, z.core.$strip>>>;
        portfolioItems: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodOptional<z.ZodString>;
            title: z.ZodString;
            description: z.ZodOptional<z.ZodString>;
            url: z.ZodOptional<z.ZodString>;
            image: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
    }, z.core.$strip>>;
    styleData: z.ZodOptional<z.ZodObject<{
        colorPalette: z.ZodDefault<z.ZodString>;
        fontFamily: z.ZodDefault<z.ZodString>;
        spacingPreset: z.ZodDefault<z.ZodString>;
        layout: z.ZodOptional<z.ZodString>;
        sections: z.ZodOptional<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            type: z.ZodEnum<{
                hero: "hero";
                about: "about";
                contact: "contact";
                portfolio: "portfolio";
                social: "social";
                cta: "cta";
            }>;
            visible: z.ZodBoolean;
            order: z.ZodNumber;
        }, z.core.$strip>>>;
        backgroundImage: z.ZodOptional<z.ZodString>;
        customCSS: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const createCustomRequestSchema: z.ZodObject<{
    description: z.ZodString;
    attachments: z.ZodOptional<z.ZodArray<z.ZodObject<{
        url: z.ZodString;
        filename: z.ZodString;
    }, z.core.$strip>>>;
    desiredDueDate: z.ZodOptional<z.ZodString>;
    budget: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const paginationSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
export declare const idParamSchema: z.ZodObject<{
    id: z.ZodString;
}, z.core.$strip>;
export declare const slugParamSchema: z.ZodObject<{
    slug: z.ZodString;
}, z.core.$strip>;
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
//# sourceMappingURL=index.d.ts.map