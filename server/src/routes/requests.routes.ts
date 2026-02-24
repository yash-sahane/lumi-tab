import { Router } from "express";
import requestsController from "../controllers/requests.controller";
import { authenticate, validate } from "../middleware";
import { createCustomRequestSchema } from "../validations";

const router = Router();

// All request routes require authentication
router.use(authenticate);

// User endpoints
router.post(
  "/",
  validate(createCustomRequestSchema),
  requestsController.createRequest,
);
router.get("/", requestsController.getUserRequests);
router.get("/:id", requestsController.getUserRequestById);

export default router;
