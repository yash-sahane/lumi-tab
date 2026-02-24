import { Request, Response } from "express";
import portfolioService from "../services/portfolio.service";
import { asyncHandler, ApiResponse } from "../utils";

class PortfolioController {
  /**
   * GET /api/v1/portfolio/:slug
   * Get public portfolio data
   */
  getPortfolio = asyncHandler(async (req: Request, res: Response) => {
    const slug = req.params.slug as string;
    const portfolio = await portfolioService.getPortfolio(slug);

    ApiResponse.success(res, portfolio);
  });

  /**
   * POST /api/v1/portfolio/:slug/track
   * Track an analytics event
   */
  trackEvent = asyncHandler(async (req: Request, res: Response) => {
    const slug = req.params.slug as string;
    const { eventType, eventData } = req.body;

    if (!eventType) {
      res.status(400).json({ success: false, message: "eventType required" });
      return;
    }

    const ip = (req.ip || req.headers["x-forwarded-for"] || "") as string;
    const userAgent = (req.headers["user-agent"] || "") as string;

    await portfolioService.trackEvent(
      slug,
      eventType,
      eventData,
      ip,
      userAgent,
    );
    ApiResponse.success(res, null, "Event tracked");
  });

  /**
   * GET /api/v1/portfolio/:slug/vcard
   * Download vCard
   */
  downloadVCard = asyncHandler(async (req: Request, res: Response) => {
    const slug = req.params.slug as string;
    const portfolio = await portfolioService.getPortfolio(slug);

    const vcard = portfolioService.generateVCard(portfolio.profileData);
    const safeName = (portfolio.profileData.displayName || "contact").replace(
      /[^a-zA-Z0-9_-]/g,
      "_",
    );

    res.setHeader("Content-Type", "text/vcard; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${safeName}.vcf"`,
    );
    res.send(vcard);
  });
}

export default new PortfolioController();
