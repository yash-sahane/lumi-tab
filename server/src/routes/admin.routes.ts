import { Router } from "express";
import templatesController from "../controllers/templates.controller";
import requestsController from "../controllers/requests.controller";
import adminController from "../controllers/admin.controller";
import { validate } from "../middleware";
import {
  createTemplateSchema,
  updateTemplateSchema,
  updateCustomRequestSchema,
  assignRequestSchema,
  deliverTemplateSchema,
} from "../validations";

const router = Router();

// ─── Dashboard ─────────────────────────────────────────────────────────────
router.get("/stats", adminController.getStats);

// ─── User management ───────────────────────────────────────────────────────
router.get("/users", adminController.getUsers);
router.get("/users/:id", adminController.getUserById);
router.patch("/users/:id", adminController.updateUser);
router.delete("/users/:id", adminController.deleteUser);
router.post("/users/:id/impersonate", adminController.impersonateUser);

// ─── Audit logs ────────────────────────────────────────────────────────────
router.get("/audit-logs", adminController.getAuditLogs);

// ─── Template management ───────────────────────────────────────────────────
router.post(
  "/templates",
  validate(createTemplateSchema),
  templatesController.createTemplate,
);
router.put(
  "/templates/:id",
  validate(updateTemplateSchema),
  templatesController.updateTemplate,
);
router.delete("/templates/:id", templatesController.deleteTemplate);
router.patch("/templates/:id/toggle", templatesController.toggleTemplateStatus);

// Admin routes for custom request management
router.get("/requests", requestsController.getAllRequests);
router.get("/requests/stats", requestsController.getRequestStats);
router.get("/requests/:id", requestsController.getRequestById);
router.put(
  "/requests/:id",
  validate(updateCustomRequestSchema),
  requestsController.updateRequest,
);
router.post(
  "/requests/:id/assign",
  validate(assignRequestSchema),
  requestsController.assignRequest,
);
router.post(
  "/requests/:id/deliver",
  validate(deliverTemplateSchema),
  requestsController.deliverTemplate,
);

export default router;
