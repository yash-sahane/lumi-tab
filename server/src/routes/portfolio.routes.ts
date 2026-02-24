import { Router } from "express";
import portfolioController from "../controllers/portfolio.controller";
import { trackingLimiter } from "../middleware/rateLimiter";

const router = Router();

// Public routes — no authentication required
router.get("/:slug", portfolioController.getPortfolio);
router.post("/:slug/track", trackingLimiter, portfolioController.trackEvent);
router.get("/:slug/vcard", portfolioController.downloadVCard);

export default router;
