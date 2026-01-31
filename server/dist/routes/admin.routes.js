"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const templates_controller_1 = __importDefault(require("../controllers/templates.controller"));
const router = (0, express_1.Router)();
// Admin routes for template management
router.post('/templates', templates_controller_1.default.createTemplate);
router.put('/templates/:id', templates_controller_1.default.updateTemplate);
router.delete('/templates/:id', templates_controller_1.default.deleteTemplate);
router.patch('/templates/:id/toggle', templates_controller_1.default.toggleTemplateStatus);
exports.default = router;
//# sourceMappingURL=admin.routes.js.map