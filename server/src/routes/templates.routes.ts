import { Router } from 'express';
import templatesController from '../controllers/templates.controller';
import { optionalAuth } from '../middleware';

const router = Router();

// Public routes (with optional auth for plan checking)
router.get('/', optionalAuth, templatesController.getTemplates);
router.get('/featured', optionalAuth, templatesController.getFeaturedTemplates);
router.get('/:slug', optionalAuth, templatesController.getTemplateBySlug);
router.get('/:slug/preview', templatesController.getTemplatePreview);

export default router;
