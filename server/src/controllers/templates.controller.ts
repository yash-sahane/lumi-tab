import { Request, Response } from "express";
import templatesService from "../services/templates.service";
import { PlanType } from "@prisma/client";
import { prisma } from "../config";
import { asyncHandler } from "../utils";
import { ApiResponse } from "../utils";
import { AuthenticatedRequest } from "../middleware/auth";

/**
 * Helper to get user's plan type from the database
 */
async function getUserPlanType(req: Request): Promise<PlanType | undefined> {
  const userId = (req as AuthenticatedRequest).user?.userId;
  if (!userId) return undefined;

  const user = await prisma.user.findUnique({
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
  getTemplates = asyncHandler(async (req: Request, res: Response) => {
    const { plan, featured, search } = req.query;

    const filters: any = {};

    if (plan && ["BASIC", "PRO", "CUSTOM"].includes(plan as string)) {
      filters.planType = plan as PlanType;
    }

    if (featured === "true") {
      filters.isFeatured = true;
    }

    if (search && typeof search === "string") {
      filters.search = search;
    }

    const userPlan = await getUserPlanType(req);
    const templates = await templatesService.getTemplates(filters, userPlan);

    ApiResponse.success(res, templates);
  });

  /**
   * GET /api/v1/templates/:slug
   * Get single template by slug
   */
  getTemplateBySlug = asyncHandler(async (req: Request, res: Response) => {
    const slug = req.params.slug as string;
    const userPlan = await getUserPlanType(req);
    const template = await templatesService.getTemplateBySlug(slug, userPlan);

    ApiResponse.success(res, template);
  });

  /**
   * GET /api/v1/templates/:slug/preview
   * Get template preview with sample data
   */
  getTemplatePreview = asyncHandler(async (req: Request, res: Response) => {
    const slug = req.params.slug as string;
    const preview = await templatesService.getTemplatePreview(slug);

    ApiResponse.success(res, preview);
  });

  /**
   * POST /api/v1/admin/templates
   * Create new template (admin only)
   */
  createTemplate = asyncHandler(async (req: Request, res: Response) => {
    const templateData = req.body;
    const template = await templatesService.createTemplate(templateData);

    ApiResponse.created(res, template, "Template created successfully");
  });

  /**
   * PUT /api/v1/admin/templates/:id
   * Update template (admin only)
   */
  updateTemplate = asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const updateData = req.body;
    const template = await templatesService.updateTemplate(id, updateData);

    ApiResponse.success(res, template, "Template updated successfully");
  });

  /**
   * DELETE /api/v1/admin/templates/:id
   * Delete template (admin only)
   */
  deleteTemplate = asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const result = await templatesService.deleteTemplate(id);

    ApiResponse.success(res, null, result.message);
  });

  /**
   * PATCH /api/v1/admin/templates/:id/toggle
   * Toggle template active status (admin only)
   */
  toggleTemplateStatus = asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const template = await templatesService.toggleTemplateStatus(id);

    ApiResponse.success(
      res,
      template,
      `Template ${template.isActive ? "activated" : "deactivated"} successfully`,
    );
  });

  /**
   * GET /api/v1/templates/featured
   * Get featured templates
   */
  getFeaturedTemplates = asyncHandler(async (req: Request, res: Response) => {
    const userPlan = await getUserPlanType(req);
    const templates = await templatesService.getFeaturedTemplates(userPlan);

    ApiResponse.success(res, templates);
  });
}

export default new TemplatesController();
