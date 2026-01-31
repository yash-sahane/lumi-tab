"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_routes_1 = __importDefault(require("./auth.routes"));
const templates_routes_1 = __importDefault(require("./templates.routes"));
const admin_routes_1 = __importDefault(require("./admin.routes"));
const middleware_1 = require("../middleware");
const router = (0, express_1.Router)();
// Apply API rate limiter to all routes
router.use(middleware_1.apiLimiter);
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
router.use('/auth', auth_routes_1.default);
router.use('/templates', templates_routes_1.default);
router.use('/admin', middleware_1.authenticate, middleware_1.requireAdmin, admin_routes_1.default);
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
exports.default = router;
//# sourceMappingURL=index.js.map