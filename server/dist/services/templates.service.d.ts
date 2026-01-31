import { PlanType, Prisma } from '@prisma/client';
interface TemplateFilters {
    planType?: PlanType;
    isActive?: boolean;
    isFeatured?: boolean;
    search?: string;
}
interface CreateTemplateData {
    name: string;
    slug: string;
    description?: string;
    thumbnailUrl: string;
    previewUrl?: string;
    templateData: any;
    planRequired: PlanType;
    isActive?: boolean;
    isFeatured?: boolean;
    sortOrder?: number;
}
interface UpdateTemplateData {
    name?: string;
    slug?: string;
    description?: string;
    thumbnailUrl?: string;
    previewUrl?: string;
    templateData?: any;
    planRequired?: PlanType;
    isActive?: boolean;
    isFeatured?: boolean;
    sortOrder?: number;
}
declare class TemplatesService {
    /**
     * Get all templates with optional filtering
     */
    getTemplates(filters?: TemplateFilters, userPlan?: PlanType): Promise<any[]>;
    /**
     * Get template by slug
     */
    getTemplateBySlug(slug: string, userPlan?: PlanType): Promise<{
        isLocked: boolean;
        usageCount: number;
        _count: {
            cards: number;
        };
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        thumbnailUrl: string;
        previewUrl: string | null;
        templateData: Prisma.JsonValue;
        planRequired: import("@prisma/client").$Enums.PlanType;
        isActive: boolean;
        isFeatured: boolean;
        sortOrder: number;
    }>;
    /**
     * Get template by ID (for admin use)
     */
    getTemplateById(id: string): Promise<{
        usageCount: number;
        _count: {
            cards: number;
        };
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        thumbnailUrl: string;
        previewUrl: string | null;
        templateData: Prisma.JsonValue;
        planRequired: import("@prisma/client").$Enums.PlanType;
        isActive: boolean;
        isFeatured: boolean;
        sortOrder: number;
    }>;
    /**
     * Get template preview with sample data
     */
    getTemplatePreview(slug: string): Promise<{
        template: {
            id: string;
            name: string;
            slug: string;
            templateData: Prisma.JsonValue;
            planRequired: import("@prisma/client").$Enums.PlanType;
        };
        sampleData: {
            displayName: string;
            title: string;
            bio: string;
            email: string;
            phone: string;
            website: string;
            location: string;
            company: string;
            profileImage: string;
            socialLinks: {
                platform: string;
                url: string;
            }[];
            portfolioItems: {
                title: string;
                description: string;
                url: string;
                image: string;
            }[];
        };
    }>;
    /**
     * Create new template (admin only)
     */
    createTemplate(data: CreateTemplateData): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        thumbnailUrl: string;
        previewUrl: string | null;
        templateData: Prisma.JsonValue;
        planRequired: import("@prisma/client").$Enums.PlanType;
        isActive: boolean;
        isFeatured: boolean;
        sortOrder: number;
    }>;
    /**
     * Update template (admin only)
     */
    updateTemplate(id: string, data: UpdateTemplateData): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        thumbnailUrl: string;
        previewUrl: string | null;
        templateData: Prisma.JsonValue;
        planRequired: import("@prisma/client").$Enums.PlanType;
        isActive: boolean;
        isFeatured: boolean;
        sortOrder: number;
    }>;
    /**
     * Delete template (admin only)
     */
    deleteTemplate(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
    /**
     * Toggle template active status (admin only)
     */
    toggleTemplateStatus(id: string): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        thumbnailUrl: string;
        previewUrl: string | null;
        templateData: Prisma.JsonValue;
        planRequired: import("@prisma/client").$Enums.PlanType;
        isActive: boolean;
        isFeatured: boolean;
        sortOrder: number;
    }>;
    /**
     * Get featured templates
     */
    getFeaturedTemplates(userPlan?: PlanType): Promise<any[]>;
    /**
     * Check if template is locked for user's plan
     */
    private isTemplateLocked;
}
declare const _default: TemplatesService;
export default _default;
//# sourceMappingURL=templates.service.d.ts.map