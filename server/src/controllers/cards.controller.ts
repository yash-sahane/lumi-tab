import { Request, Response } from "express";
import cardsService from "../services/cards.service";
import { asyncHandler, ApiResponse } from "../utils";
import { AuthenticatedRequest } from "../middleware/auth";

/** Extract userId from authenticated request (routes use authenticate middleware) */
function getUserId(req: Request): string {
  return (req as AuthenticatedRequest).user!.userId;
}

class CardsController {
  /**
   * GET /api/v1/cards
   * List user's cards
   */
  getCards = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const { status, search } = req.query;

    const filters: Record<string, string> = {};
    if (status && typeof status === "string") {
      filters.status = status;
    }
    if (search && typeof search === "string") {
      filters.search = search;
    }

    const cards = await cardsService.getCards(userId, filters as any);
    ApiResponse.success(res, cards);
  });

  /**
   * GET /api/v1/cards/stats
   * Get card statistics
   */
  getCardStats = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const stats = await cardsService.getCardStats(userId);
    ApiResponse.success(res, stats);
  });

  /**
   * GET /api/v1/cards/check-slug/:slug
   * Check slug availability
   */
  checkSlug = asyncHandler(async (req: Request, res: Response) => {
    const slug = req.params.slug as string;
    const result = await cardsService.checkSlug(slug);
    ApiResponse.success(res, result);
  });

  /**
   * GET /api/v1/cards/:id
   * Get card details
   */
  getCardById = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const id = req.params.id as string;
    const card = await cardsService.getCardById(id, userId);
    ApiResponse.success(res, card);
  });

  /**
   * POST /api/v1/cards
   * Create a new card
   */
  createCard = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const card = await cardsService.createCard(userId, req.body);
    ApiResponse.created(res, card, "Card created successfully");
  });

  /**
   * PUT /api/v1/cards/:id
   * Update card
   */
  updateCard = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const id = req.params.id as string;
    const card = await cardsService.updateCard(id, userId, req.body);
    ApiResponse.success(res, card, "Card updated successfully");
  });

  /**
   * DELETE /api/v1/cards/:id
   * Delete card
   */
  deleteCard = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const id = req.params.id as string;
    const result = await cardsService.deleteCard(id, userId);
    ApiResponse.success(res, null, result.message);
  });

  /**
   * POST /api/v1/cards/:id/publish
   * Publish a card
   */
  publishCard = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const id = req.params.id as string;
    const card = await cardsService.publishCard(id, userId);
    ApiResponse.success(res, card, "Card published successfully");
  });

  /**
   * POST /api/v1/cards/:id/unpublish
   * Unpublish a card
   */
  unpublishCard = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const id = req.params.id as string;
    const card = await cardsService.unpublishCard(id, userId);
    ApiResponse.success(res, card, "Card unpublished successfully");
  });

  /**
   * POST /api/v1/cards/:id/clone
   * Clone a card
   */
  cloneCard = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const id = req.params.id as string;
    const card = await cardsService.cloneCard(id, userId);
    ApiResponse.created(res, card, "Card cloned successfully");
  });

  /**
   * GET /api/v1/cards/:id/qr
   * Generate QR code for a card
   * Query params: format (png|svg), color (hex), bg (hex), size (number), logo (url)
   */
  getQRCode = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const id = req.params.id as string;
    const format = (req.query.format as string) === "svg" ? "svg" : "png";
    const darkColor = (req.query.color as string) || undefined;
    const lightColor = (req.query.bg as string) || undefined;
    const width = req.query.size
      ? parseInt(req.query.size as string, 10)
      : undefined;
    const logoUrl = (req.query.logo as string) || undefined;

    const result = await cardsService.getQRCode(id, userId, {
      format: format as "png" | "svg",
      darkColor,
      lightColor,
      width,
      logoUrl,
    });

    res.setHeader("Content-Type", result.contentType);
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.send(result.data);
  });
}

export default new CardsController();
