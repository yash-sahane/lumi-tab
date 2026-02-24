"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("../config");
const errorHandler_1 = require("../middleware/errorHandler");
class TemplatesService {
    /**
     * Get all templates with optional filtering
     */
    async getTemplates(filters = {}, userPlan) {
        const where = {
            isActive: filters.isActive !== undefined ? filters.isActive : true,
        };
        // Apply plan filter
        if (filters.planType) {
            where.planRequired = filters.planType;
        }
        // Apply featured filter
        if (filters.isFeatured !== undefined) {
            where.isFeatured = filters.isFeatured;
        }
        // Apply search filter
        if (filters.search) {
            where.OR = [
                { name: { contains: filters.search, mode: "insensitive" } },
                { description: { contains: filters.search, mode: "insensitive" } },
            ];
        }
        const templates = await config_1.prisma.template.findMany({
            where,
            orderBy: [
                { isFeatured: "desc" },
                { sortOrder: "asc" },
                { createdAt: "desc" },
            ],
            select: {
                id: true,
                name: true,
                slug: true,
                description: true,
                thumbnailUrl: true,
                previewUrl: true,
                planRequired: true,
                isActive: true,
                isFeatured: true,
                sortOrder: true,
                createdAt: true,
                _count: {
                    select: {
                        cards: true,
                    },
                },
            },
        });
        // Add locked status based on user's plan
        const templatesWithAccess = templates.map((template) => ({
            ...template,
            isLocked: userPlan
                ? this.isTemplateLocked(template.planRequired, userPlan)
                : false,
            usageCount: template._count.cards,
        }));
        return templatesWithAccess;
    }
    /**
     * Get template by slug
     */
    async getTemplateBySlug(slug, userPlan) {
        const template = await config_1.prisma.template.findUnique({
            where: { slug },
            include: {
                _count: {
                    select: {
                        cards: true,
                    },
                },
            },
        });
        if (!template) {
            throw errorHandler_1.HttpError.notFound("Template not found");
        }
        if (!template.isActive) {
            throw errorHandler_1.HttpError.notFound("Template is not available");
        }
        return {
            ...template,
            isLocked: userPlan
                ? this.isTemplateLocked(template.planRequired, userPlan)
                : false,
            usageCount: template._count.cards,
        };
    }
    /**
     * Get template by ID (for admin use)
     */
    async getTemplateById(id) {
        const template = await config_1.prisma.template.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        cards: true,
                    },
                },
            },
        });
        if (!template) {
            throw errorHandler_1.HttpError.notFound("Template not found");
        }
        return {
            ...template,
            usageCount: template._count.cards,
        };
    }
    /**
     * Get template preview with sample data
     */
    async getTemplatePreview(slug) {
        const template = await config_1.prisma.template.findUnique({
            where: { slug },
            select: {
                id: true,
                name: true,
                slug: true,
                templateData: true,
                planRequired: true,
            },
        });
        if (!template) {
            throw errorHandler_1.HttpError.notFound("Template not found");
        }
        // Generate sample data for preview
        const sampleData = {
            displayName: "John Doe",
            title: "Product Designer",
            bio: "Passionate about creating beautiful and functional user experiences. 5+ years of experience in UX/UI design.",
            email: "john.doe@example.com",
            phone: "+91 98765 43210",
            website: "https://johndoe.design",
            location: "Mumbai, India",
            company: "Design Studio",
            profileImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400",
            socialLinks: [
                { platform: "LinkedIn", url: "https://linkedin.com/in/johndoe" },
                { platform: "Twitter", url: "https://twitter.com/johndoe" },
                { platform: "Dribbble", url: "https://dribbble.com/johndoe" },
                { platform: "Behance", url: "https://behance.net/johndoe" },
            ],
            portfolioItems: [
                {
                    title: "E-commerce Mobile App",
                    description: "Complete redesign of a fashion e-commerce platform",
                    url: "https://example.com/project1",
                    image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800",
                },
                {
                    title: "SaaS Dashboard",
                    description: "Analytics dashboard for marketing automation tool",
                    url: "https://example.com/project2",
                    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800",
                },
                {
                    title: "Brand Identity",
                    description: "Complete branding package for a startup",
                    url: "https://example.com/project3",
                    image: "https://images.unsplash.com/photo-1634942537034-2531766767d1?w=800",
                },
            ],
        };
        return {
            template: {
                id: template.id,
                name: template.name,
                slug: template.slug,
                templateData: template.templateData,
                planRequired: template.planRequired,
            },
            sampleData,
        };
    }
    /**
     * Create new template (admin only)
     */
    async createTemplate(data) {
        // Check if slug already exists
        const existing = await config_1.prisma.template.findUnique({
            where: { slug: data.slug },
        });
        if (existing) {
            throw errorHandler_1.HttpError.conflict("Template with this slug already exists");
        }
        const template = await config_1.prisma.template.create({
            data: {
                name: data.name,
                slug: data.slug,
                description: data.description,
                thumbnailUrl: data.thumbnailUrl,
                previewUrl: data.previewUrl,
                templateData: data.templateData,
                planRequired: data.planRequired,
                isActive: data.isActive !== undefined ? data.isActive : true,
                isFeatured: data.isFeatured || false,
                sortOrder: data.sortOrder || 0,
            },
        });
        return template;
    }
    /**
     * Update template (admin only)
     */
    async updateTemplate(id, data) {
        // Check if template exists
        const existing = await config_1.prisma.template.findUnique({
            where: { id },
        });
        if (!existing) {
            throw errorHandler_1.HttpError.notFound("Template not found");
        }
        // If slug is being updated, check for conflicts
        if (data.slug && data.slug !== existing.slug) {
            const slugExists = await config_1.prisma.template.findUnique({
                where: { slug: data.slug },
            });
            if (slugExists) {
                throw errorHandler_1.HttpError.conflict("Template with this slug already exists");
            }
        }
        const template = await config_1.prisma.template.update({
            where: { id },
            data,
        });
        return template;
    }
    /**
     * Delete template (admin only)
     */
    async deleteTemplate(id) {
        // Check if template is in use
        const cardsCount = await config_1.prisma.card.count({
            where: { templateId: id },
        });
        if (cardsCount > 0) {
            throw errorHandler_1.HttpError.conflict(`Cannot delete template. It is being used by ${cardsCount} card(s)`);
        }
        await config_1.prisma.template.delete({
            where: { id },
        });
        return { success: true, message: "Template deleted successfully" };
    }
    /**
     * Toggle template active status (admin only)
     */
    async toggleTemplateStatus(id) {
        const template = await config_1.prisma.template.findUnique({
            where: { id },
        });
        if (!template) {
            throw errorHandler_1.HttpError.notFound("Template not found");
        }
        const updated = await config_1.prisma.template.update({
            where: { id },
            data: { isActive: !template.isActive },
        });
        return updated;
    }
    /**
     * Get featured templates
     */
    async getFeaturedTemplates(userPlan) {
        return this.getTemplates({ isFeatured: true }, userPlan);
    }
    /**
     * Check if template is locked for user's plan
     */
    isTemplateLocked(templatePlan, userPlan) {
        const planHierarchy = {
            BASIC: 0,
            PRO: 1,
            CUSTOM: 2,
        };
        return planHierarchy[templatePlan] > planHierarchy[userPlan];
    }
}
exports.default = new TemplatesService();
//# sourceMappingURL=templates.service.js.map