import { Request, Response } from 'express';
declare class TemplatesController {
    /**
     * GET /api/v1/templates
     * Get all templates (public, with optional filters)
     */
    getTemplates(req: Request, res: Response): Promise<void>;
    /**
     * GET /api/v1/templates/:slug
     * Get single template by slug
     */
    getTemplateBySlug(req: Request, res: Response): Promise<void>;
    /**
     * GET /api/v1/templates/:slug/preview
     * Get template preview with sample data
     */
    getTemplatePreview(req: Request, res: Response): Promise<void>;
    /**
     * POST /api/v1/admin/templates
     * Create new template (admin only)
     */
    createTemplate(req: Request, res: Response): Promise<void>;
    /**
     * PUT /api/v1/admin/templates/:id
     * Update template (admin only)
     */
    updateTemplate(req: Request, res: Response): Promise<void>;
    /**
     * DELETE /api/v1/admin/templates/:id
     * Delete template (admin only)
     */
    deleteTemplate(req: Request, res: Response): Promise<void>;
    /**
     * PATCH /api/v1/admin/templates/:id/toggle
     * Toggle template active status (admin only)
     */
    toggleTemplateStatus(req: Request, res: Response): Promise<void>;
    /**
     * GET /api/v1/templates/featured
     * Get featured templates
     */
    getFeaturedTemplates(req: Request, res: Response): Promise<void>;
}
declare const _default: TemplatesController;
export default _default;
//# sourceMappingURL=templates.controller.d.ts.map