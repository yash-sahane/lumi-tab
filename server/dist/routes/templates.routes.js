"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const templates_controller_1 = __importDefault(require("../controllers/templates.controller"));
const middleware_1 = require("../middleware");
const router = (0, express_1.Router)();
// Public routes (with optional auth for plan checking)
router.get('/', middleware_1.optionalAuth, templates_controller_1.default.getTemplates);
router.get('/featured', middleware_1.optionalAuth, templates_controller_1.default.getFeaturedTemplates);
router.get('/:slug', middleware_1.optionalAuth, templates_controller_1.default.getTemplateBySlug);
router.get('/:slug/preview', templates_controller_1.default.getTemplatePreview);
exports.default = router;
//# sourceMappingURL=templates.routes.js.map