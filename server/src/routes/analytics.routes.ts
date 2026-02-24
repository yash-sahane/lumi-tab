import { Router } from "express";
import {
  trackEvent,
  getCardAnalytics,
  getOverviewStats,
  exportCardAnalytics,
} from "../controllers/analytics.controller";
import { authenticate, trackingLimiter, requirePlan } from "../middleware";

const router = Router();

// ======================== PUBLIC ========================

// POST /analytics/track – public event ingestion
router.post("/track", trackingLimiter, trackEvent);

// ======================== AUTHENTICATED ========================

// GET /analytics/overview – overview stats for all user's cards
router.get("/overview", authenticate, getOverviewStats);

// GET /analytics/cards/:id – analytics for a specific card
router.get("/cards/:id", authenticate, getCardAnalytics);

// GET /analytics/cards/:id/export – CSV export (Pro only)
router.get(
  "/cards/:id/export",
  authenticate,
  requirePlan("PRO"),
  exportCardAnalytics,
);

export default router;
