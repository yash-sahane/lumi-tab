"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const templates_service_1 = __importDefault(require("../services/templates.service"));
class TemplatesController {
    /**
     * GET /api/v1/templates
     * Get all templates (public, with optional filters)
     */
    async getTemplates(req, res) {
        try {
            const { plan, featured, search } = req.query;
            const filters = {};
            if (plan && ['BASIC', 'PRO', 'CUSTOM'].includes(plan)) {
                filters.planType = plan;
            }
            if (featured === 'true') {
                filters.isFeatured = true;
            }
            if (search && typeof search === 'string') {
                filters.search = search;
            }
            // Get user's plan if authenticated
            const userPlan = req.user?.planType;
            const templates = await templates_service_1.default.getTemplates(filters, userPlan);
            res.status(200).json({
                success: true,
                data: templates,
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: {
                    code: 'TEMPLATES_FETCH_ERROR',
                    message: error.message || 'Failed to fetch templates',
                },
            });
        }
    }
    /**
     * GET /api/v1/templates/:slug
     * Get single template by slug
     */
    async getTemplateBySlug(req, res) {
        try {
            const slug = req.params.slug;
            // Get user's plan if authenticated
            const userPlan = req.user?.planType;
            const template = await templates_service_1.default.getTemplateBySlug(slug, userPlan);
            res.status(200).json({
                success: true,
                data: template,
            });
        }
        catch (error) {
            const statusCode = error.message === 'Template not found' ? 404 : 500;
            res.status(statusCode).json({
                success: false,
                error: {
                    code: error.message === 'Template not found' ? 'TEMPLATE_NOT_FOUND' : 'TEMPLATE_FETCH_ERROR',
                    message: error.message || 'Failed to fetch template',
                },
            });
        }
    }
    /**
     * GET /api/v1/templates/:slug/preview
     * Get template preview with sample data
     */
    async getTemplatePreview(req, res) {
        try {
            const slug = req.params.slug;
            const preview = await templates_service_1.default.getTemplatePreview(slug);
            res.status(200).json({
                success: true,
                data: preview,
            });
        }
        catch (error) {
            const statusCode = error.message === 'Template not found' ? 404 : 500;
            res.status(statusCode).json({
                success: false,
                error: {
                    code: error.message === 'Template not found' ? 'TEMPLATE_NOT_FOUND' : 'PREVIEW_FETCH_ERROR',
                    message: error.message || 'Failed to fetch template preview',
                },
            });
        }
    }
    /**
     * POST /api/v1/admin/templates
     * Create new template (admin only)
     */
    async createTemplate(req, res) {
        try {
            const templateData = req.body;
            const template = await templates_service_1.default.createTemplate(templateData);
            res.status(201).json({
                success: true,
                data: template,
                message: 'Template created successfully',
            });
        }
        catch (error) {
            const statusCode = error.message.includes('already exists') ? 409 : 500;
            res.status(statusCode).json({
                success: false,
                error: {
                    code: error.message.includes('already exists') ? 'SLUG_CONFLICT' : 'TEMPLATE_CREATE_ERROR',
                    message: error.message || 'Failed to create template',
                },
            });
        }
    }
    /**
     * PUT /api/v1/admin/templates/:id
     * Update template (admin only)
     */
    async updateTemplate(req, res) {
        try {
            const id = req.params.id;
            const updateData = req.body;
            const template = await templates_service_1.default.updateTemplate(id, updateData);
            res.status(200).json({
                success: true,
                data: template,
                message: 'Template updated successfully',
            });
        }
        catch (error) {
            const statusCode = error.message === 'Template not found' ? 404 :
                error.message.includes('already exists') ? 409 : 500;
            res.status(statusCode).json({
                success: false,
                error: {
                    code: error.message === 'Template not found' ? 'TEMPLATE_NOT_FOUND' :
                        error.message.includes('already exists') ? 'SLUG_CONFLICT' :
                            'TEMPLATE_UPDATE_ERROR',
                    message: error.message || 'Failed to update template',
                },
            });
        }
    }
    /**
     * DELETE /api/v1/admin/templates/:id
     * Delete template (admin only)
     */
    async deleteTemplate(req, res) {
        try {
            const id = req.params.id;
            const result = await templates_service_1.default.deleteTemplate(id);
            res.status(200).json({
                success: true,
                message: result.message,
            });
        }
        catch (error) {
            const statusCode = error.message === 'Template not found' ? 404 :
                error.message.includes('being used') ? 409 : 500;
            res.status(statusCode).json({
                success: false,
                error: {
                    code: error.message === 'Template not found' ? 'TEMPLATE_NOT_FOUND' :
                        error.message.includes('being used') ? 'TEMPLATE_IN_USE' :
                            'TEMPLATE_DELETE_ERROR',
                    message: error.message || 'Failed to delete template',
                },
            });
        }
    }
    /**
     * PATCH /api/v1/admin/templates/:id/toggle
     * Toggle template active status (admin only)
     */
    async toggleTemplateStatus(req, res) {
        try {
            const id = req.params.id;
            const template = await templates_service_1.default.toggleTemplateStatus(id);
            res.status(200).json({
                success: true,
                data: template,
                message: `Template ${template.isActive ? 'activated' : 'deactivated'} successfully`,
            });
        }
        catch (error) {
            const statusCode = error.message === 'Template not found' ? 404 : 500;
            res.status(statusCode).json({
                success: false,
                error: {
                    code: error.message === 'Template not found' ? 'TEMPLATE_NOT_FOUND' : 'TOGGLE_STATUS_ERROR',
                    message: error.message || 'Failed to toggle template status',
                },
            });
        }
    }
    /**
     * GET /api/v1/templates/featured
     * Get featured templates
     */
    async getFeaturedTemplates(req, res) {
        try {
            // Get user's plan if authenticated
            const userPlan = req.user?.planType;
            const templates = await templates_service_1.default.getFeaturedTemplates(userPlan);
            res.status(200).json({
                success: true,
                data: templates,
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: {
                    code: 'FEATURED_TEMPLATES_ERROR',
                    message: error.message || 'Failed to fetch featured templates',
                },
            });
        }
    }
}
exports.default = new TemplatesController();
//# sourceMappingURL=templates.controller.js.map