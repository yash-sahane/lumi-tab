import { Request, Response } from "express";
import { AuthenticatedRequest } from "../middleware";
import { ApiResponse, asyncHandler } from "../utils";
import analyticsService from "../services/analytics.service";

// ==================== PUBLIC: Track Event ====================

/**
 * POST /analytics/track
 * Track an analytics event (public – no auth required)
 */
export const trackEvent = asyncHandler(async (req: Request, res: Response) => {
  const { cardId, eventType, eventData } = req.body;

  if (!cardId || !eventType) {
    ApiResponse.badRequest(res, "cardId and eventType are required");
    return;
  }

  // Validate event type
  const validEvents = [
    "scan",
    "view",
    "click_email",
    "click_phone",
    "click_website",
    "click_social",
    "click_portfolio",
    "download_vcard",
  ];

  if (!validEvents.includes(eventType)) {
    ApiResponse.badRequest(
      res,
      `Invalid eventType. Must be one of: ${validEvents.join(", ")}`,
    );
    return;
  }

  const ip =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
    req.ip ||
    "";
  const userAgent = req.headers["user-agent"] || "";

  // Fire and forget – don't make the client wait for geo lookup
  analyticsService
    .trackEvent(cardId, eventType, eventData, ip, userAgent)
    .catch(() => {
      /* best effort */
    });

  ApiResponse.success(res, null, "Event tracked");
});

// ==================== AUTHENTICATED: Card Analytics ====================

/**
 * GET /analytics/cards/:id
 * Get analytics for a specific card
 */
export const getCardAnalytics = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const id = req.params.id as string;

    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate as string) : undefined;
    const end = endDate ? new Date(endDate as string) : undefined;

    // Validate dates if provided
    if (start && isNaN(start.getTime())) {
      ApiResponse.badRequest(res, "Invalid startDate");
      return;
    }
    if (end && isNaN(end.getTime())) {
      ApiResponse.badRequest(res, "Invalid endDate");
      return;
    }

    try {
      const analytics = await analyticsService.getCardAnalytics(
        id,
        userId,
        start,
        end,
      );
      ApiResponse.success(res, analytics);
    } catch (err) {
      if ((err as Error).message === "Card not found") {
        ApiResponse.notFound(res, "Card not found or not owned by you");
        return;
      }
      throw err;
    }
  },
);

// ==================== AUTHENTICATED: Overview Stats ====================

/**
 * GET /analytics/overview
 * Get overview analytics for all user's cards
 */
export const getOverviewStats = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;

    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate as string) : undefined;
    const end = endDate ? new Date(endDate as string) : undefined;

    if (start && isNaN(start.getTime())) {
      ApiResponse.badRequest(res, "Invalid startDate");
      return;
    }
    if (end && isNaN(end.getTime())) {
      ApiResponse.badRequest(res, "Invalid endDate");
      return;
    }

    const overview = await analyticsService.getOverviewStats(
      userId,
      start,
      end,
    );
    ApiResponse.success(res, overview);
  },
);

// ==================== AUTHENTICATED: CSV Export ====================

/**
 * GET /analytics/cards/:id/export
 * Export analytics data as CSV (Pro feature)
 */
export const exportCardAnalytics = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const id = req.params.id as string;

    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate as string) : undefined;
    const end = endDate ? new Date(endDate as string) : undefined;

    try {
      const csv = await analyticsService.exportCardAnalytics(
        id,
        userId,
        start,
        end,
      );

      res.setHeader("Content-Type", "text/csv");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="analytics-${id}.csv"`,
      );
      res.send(csv);
    } catch (err) {
      if ((err as Error).message === "Card not found") {
        ApiResponse.notFound(res, "Card not found or not owned by you");
        return;
      }
      throw err;
    }
  },
);
