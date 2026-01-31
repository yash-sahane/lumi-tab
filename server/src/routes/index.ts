import { Router } from 'express';
import authRoutes from './auth.routes';
import templatesRoutes from './templates.routes';
import adminRoutes from './admin.routes';
import { apiLimiter, authenticate, requireAdmin } from '../middleware';

const router = Router();

// Apply API rate limiter to all routes
router.use(apiLimiter);

// Health check
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
    version: process.env.API_VERSION || 'v1',
  });
});

// Mount route modules
router.use('/auth', authRoutes);
router.use('/templates', templatesRoutes);
router.use('/admin', authenticate, requireAdmin, adminRoutes);

// Placeholder routes - to be implemented
router.use('/users', (_req, res) => {
  res.json({ success: true, message: 'Users route - coming soon' });
});

router.use('/cards', (_req, res) => {
  res.json({ success: true, message: 'Cards route - coming soon' });
});

router.use('/portfolio', (_req, res) => {
  res.json({ success: true, message: 'Portfolio route - coming soon' });
});

router.use('/billing', (_req, res) => {
  res.json({ success: true, message: 'Billing route - coming soon' });
});

router.use('/analytics', (_req, res) => {
  res.json({ success: true, message: 'Analytics route - coming soon' });
});

router.use('/requests', (_req, res) => {
  res.json({ success: true, message: 'Custom requests route - coming soon' });
});

router.use('/notifications', (_req, res) => {
  res.json({ success: true, message: 'Notifications route - coming soon' });
});

router.use('/uploads', (_req, res) => {
  res.json({ success: true, message: 'Uploads route - coming soon' });
});

export default router;
