import { Request, Response } from 'express';
import templatesService from '../services/templates.service';
import { PlanType } from '@prisma/client';

class TemplatesController {
  /**
   * GET /api/v1/templates
   * Get all templates (public, with optional filters)
   */
  async getTemplates(req: Request, res: Response) {
    try {
      const { plan, featured, search } = req.query;

      const filters: any = {};

      if (plan && ['BASIC', 'PRO', 'CUSTOM'].includes(plan as string)) {
        filters.planType = plan as PlanType;
      }

      if (featured === 'true') {
        filters.isFeatured = true;
      }

      if (search && typeof search === 'string') {
        filters.search = search;
      }

      // Get user's plan if authenticated
      const userPlan = (req as any).user?.planType;

      const templates = await templatesService.getTemplates(filters, userPlan);

      res.status(200).json({
        success: true,
        data: templates,
      });
    } catch (error: any) {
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
  async getTemplateBySlug(req: Request, res: Response) {
    try {
      const slug = req.params.slug as string;

      // Get user's plan if authenticated
      const userPlan = (req as any).user?.planType;

      const template = await templatesService.getTemplateBySlug(slug, userPlan);

      res.status(200).json({
        success: true,
        data: template,
      });
    } catch (error: any) {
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
  async getTemplatePreview(req: Request, res: Response) {
    try {
      const slug = req.params.slug as string;

      const preview = await templatesService.getTemplatePreview(slug);

      res.status(200).json({
        success: true,
        data: preview,
      });
    } catch (error: any) {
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
  async createTemplate(req: Request, res: Response) {
    try {
      const templateData = req.body;

      const template = await templatesService.createTemplate(templateData);

      res.status(201).json({
        success: true,
        data: template,
        message: 'Template created successfully',
      });
    } catch (error: any) {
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
  async updateTemplate(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const updateData = req.body;

      const template = await templatesService.updateTemplate(id, updateData);

      res.status(200).json({
        success: true,
        data: template,
        message: 'Template updated successfully',
      });
    } catch (error: any) {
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
  async deleteTemplate(req: Request, res: Response) {
    try {
      const id = req.params.id as string;

      const result = await templatesService.deleteTemplate(id);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error: any) {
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
  async toggleTemplateStatus(req: Request, res: Response) {
    try {
      const id = req.params.id as string;

      const template = await templatesService.toggleTemplateStatus(id);

      res.status(200).json({
        success: true,
        data: template,
        message: `Template ${template.isActive ? 'activated' : 'deactivated'} successfully`,
      });
    } catch (error: any) {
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
  async getFeaturedTemplates(req: Request, res: Response) {
    try {
      // Get user's plan if authenticated
      const userPlan = (req as any).user?.planType;

      const templates = await templatesService.getFeaturedTemplates(userPlan);

      res.status(200).json({
        success: true,
        data: templates,
      });
    } catch (error: any) {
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

export default new TemplatesController();
