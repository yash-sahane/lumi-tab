import { Router } from "express";
import authRoutes from "./auth.routes";
import usersRoutes from "./users.routes";
import templatesRoutes from "./templates.routes";
import adminRoutes from "./admin.routes";
import cardsRoutes from "./cards.routes";
import portfolioRoutes from "./portfolio.routes";
import billingRoutes from "./billing.routes";
import uploadRoutes from "./upload.routes";
import analyticsRoutes from "./analytics.routes";
import requestsRoutes from "./requests.routes";
import notificationsRoutes from "./notifications.routes";
import { apiLimiter, authenticate, requireAdmin } from "../middleware";

const router = Router();

// Apply API rate limiter to all routes
router.use(apiLimiter);

// Health check
router.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "API is running",
    timestamp: new Date().toISOString(),
    version: process.env.API_VERSION || "v1",
  });
});

// Mount route modules
router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/templates", templatesRoutes);
router.use("/cards", cardsRoutes);
router.use("/portfolio", portfolioRoutes);
router.use("/admin", authenticate, requireAdmin, adminRoutes);
router.use("/billing", billingRoutes);

router.use("/analytics", analyticsRoutes);

router.use("/requests", requestsRoutes);

router.use("/notifications", notificationsRoutes);

router.use("/uploads", uploadRoutes);

export default router;
