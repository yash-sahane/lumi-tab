import { Router } from 'express';
import templatesController from '../controllers/templates.controller';

const router = Router();

// Admin routes for template management
router.post('/templates', templatesController.createTemplate);
router.put('/templates/:id', templatesController.updateTemplate);
router.delete('/templates/:id', templatesController.deleteTemplate);
router.patch('/templates/:id/toggle', templatesController.toggleTemplateStatus);

export default router;
