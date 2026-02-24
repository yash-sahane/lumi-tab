"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const templates_controller_1 = __importDefault(require("../controllers/templates.controller"));
const requests_controller_1 = __importDefault(require("../controllers/requests.controller"));
const admin_controller_1 = __importDefault(require("../controllers/admin.controller"));
const middleware_1 = require("../middleware");
const validations_1 = require("../validations");
const router = (0, express_1.Router)();
// ─── Dashboard ─────────────────────────────────────────────────────────────
router.get("/stats", admin_controller_1.default.getStats);
// ─── User management ───────────────────────────────────────────────────────
router.get("/users", admin_controller_1.default.getUsers);
router.get("/users/:id", admin_controller_1.default.getUserById);
router.patch("/users/:id", admin_controller_1.default.updateUser);
router.delete("/users/:id", admin_controller_1.default.deleteUser);
router.post("/users/:id/impersonate", admin_controller_1.default.impersonateUser);
// ─── Audit logs ────────────────────────────────────────────────────────────
router.get("/audit-logs", admin_controller_1.default.getAuditLogs);
// ─── Template management ───────────────────────────────────────────────────
router.post("/templates", (0, middleware_1.validate)(validations_1.createTemplateSchema), templates_controller_1.default.createTemplate);
router.put("/templates/:id", (0, middleware_1.validate)(validations_1.updateTemplateSchema), templates_controller_1.default.updateTemplate);
router.delete("/templates/:id", templates_controller_1.default.deleteTemplate);
router.patch("/templates/:id/toggle", templates_controller_1.default.toggleTemplateStatus);
// Admin routes for custom request management
router.get("/requests", requests_controller_1.default.getAllRequests);
router.get("/requests/stats", requests_controller_1.default.getRequestStats);
router.get("/requests/:id", requests_controller_1.default.getRequestById);
router.put("/requests/:id", (0, middleware_1.validate)(validations_1.updateCustomRequestSchema), requests_controller_1.default.updateRequest);
router.post("/requests/:id/assign", (0, middleware_1.validate)(validations_1.assignRequestSchema), requests_controller_1.default.assignRequest);
router.post("/requests/:id/deliver", (0, middleware_1.validate)(validations_1.deliverTemplateSchema), requests_controller_1.default.deliverTemplate);
exports.default = router;
//# sourceMappingURL=admin.routes.js.map