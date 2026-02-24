"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const templates_service_1 = __importDefault(require("../services/templates.service"));
const config_1 = require("../config");
const utils_1 = require("../utils");
const utils_2 = require("../utils");
/**
 * Helper to get user's plan type from the database
 */
async function getUserPlanType(req) {
    const userId = req.user?.userId;
    if (!userId)
        return undefined;
    const user = await config_1.prisma.user.findUnique({
        where: { id: userId },
        select: { planType: true },
    });
    return user?.planType;
}
class TemplatesController {
    /**
     * GET /api/v1/templates
     * Get all templates (public, with optional filters)
     */
    getTemplates = (0, utils_1.asyncHandler)(async (req, res) => {
        const { plan, featured, search } = req.query;
        const filters = {};
        if (plan && ["BASIC", "PRO", "CUSTOM"].includes(plan)) {
            filters.planType = plan;
        }
        if (featured === "true") {
            filters.isFeatured = true;
        }
        if (search && typeof search === "string") {
            filters.search = search;
        }
        const userPlan = await getUserPlanType(req);
        const templates = await templates_service_1.default.getTemplates(filters, userPlan);
        utils_2.ApiResponse.success(res, templates);
    });
    /**
     * GET /api/v1/templates/:slug
     * Get single template by slug
     */
    getTemplateBySlug = (0, utils_1.asyncHandler)(async (req, res) => {
        const slug = req.params.slug;
        const userPlan = await getUserPlanType(req);
        const template = await templates_service_1.default.getTemplateBySlug(slug, userPlan);
        utils_2.ApiResponse.success(res, template);
    });
    /**
     * GET /api/v1/templates/:slug/preview
     * Get template preview with sample data
     */
    getTemplatePreview = (0, utils_1.asyncHandler)(async (req, res) => {
        const slug = req.params.slug;
        const preview = await templates_service_1.default.getTemplatePreview(slug);
        utils_2.ApiResponse.success(res, preview);
    });
    /**
     * POST /api/v1/admin/templates
     * Create new template (admin only)
     */
    createTemplate = (0, utils_1.asyncHandler)(async (req, res) => {
        const templateData = req.body;
        const template = await templates_service_1.default.createTemplate(templateData);
        utils_2.ApiResponse.created(res, template, "Template created successfully");
    });
    /**
     * PUT /api/v1/admin/templates/:id
     * Update template (admin only)
     */
    updateTemplate = (0, utils_1.asyncHandler)(async (req, res) => {
        const id = req.params.id;
        const updateData = req.body;
        const template = await templates_service_1.default.updateTemplate(id, updateData);
        utils_2.ApiResponse.success(res, template, "Template updated successfully");
    });
    /**
     * DELETE /api/v1/admin/templates/:id
     * Delete template (admin only)
     */
    deleteTemplate = (0, utils_1.asyncHandler)(async (req, res) => {
        const id = req.params.id;
        const result = await templates_service_1.default.deleteTemplate(id);
        utils_2.ApiResponse.success(res, null, result.message);
    });
    /**
     * PATCH /api/v1/admin/templates/:id/toggle
     * Toggle template active status (admin only)
     */
    toggleTemplateStatus = (0, utils_1.asyncHandler)(async (req, res) => {
        const id = req.params.id;
        const template = await templates_service_1.default.toggleTemplateStatus(id);
        utils_2.ApiResponse.success(res, template, `Template ${template.isActive ? "activated" : "deactivated"} successfully`);
    });
    /**
     * GET /api/v1/templates/featured
     * Get featured templates
     */
    getFeaturedTemplates = (0, utils_1.asyncHandler)(async (req, res) => {
        const userPlan = await getUserPlanType(req);
        const templates = await templates_service_1.default.getFeaturedTemplates(userPlan);
        utils_2.ApiResponse.success(res, templates);
    });
}
exports.default = new TemplatesController();
//# sourceMappingURL=templates.controller.js.map