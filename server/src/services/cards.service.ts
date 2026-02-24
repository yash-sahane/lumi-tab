import { PlanType, CardStatus, Prisma } from "@prisma/client";
import { prisma } from "../config";
import { HttpError } from "../middleware/errorHandler";
import { generateSlug } from "../utils";
import qrService, { type QROptions } from "./qr.service";

// Plan-based card limits
const CARD_LIMITS: Record<PlanType, number> = {
  BASIC: 1,
  PRO: 5,
  CUSTOM: 100,
};

interface CardFilters {
  status?: CardStatus;
  search?: string;
}

interface CreateCardData {
  templateId: string;
  slug?: string;
  profileData: Record<string, unknown>;
  styleData?: Record<string, unknown>;
}

interface UpdateCardData {
  slug?: string;
  profileData?: Record<string, unknown>;
  styleData?: Record<string, unknown>;
}

class CardsService {
  /**
   * Get all cards for a user
   */
  async getCards(userId: string, filters: CardFilters = {}) {
    const where: Prisma.CardWhereInput = { userId };

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.search) {
      where.OR = [
        {
          slug: { contains: filters.search, mode: "insensitive" },
        },
        {
          profileData: {
            path: ["displayName"],
            string_contains: filters.search,
          },
        },
      ];
    }

    const cards = await prisma.card.findMany({
      where,
      include: {
        template: {
          select: {
            id: true,
            name: true,
            slug: true,
            thumbnailUrl: true,
            planRequired: true,
          },
        },
        _count: {
          select: {
            analytics: { where: { eventType: "view" } },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return cards.map((card) => ({
      ...card,
      totalViews: card._count.analytics,
    }));
  }

  /**
   * Get card by ID with ownership check
   */
  async getCardById(id: string, userId: string) {
    const card = await prisma.card.findUnique({
      where: { id },
      include: {
        template: {
          select: {
            id: true,
            name: true,
            slug: true,
            thumbnailUrl: true,
            planRequired: true,
            templateData: true,
          },
        },
        _count: {
          select: {
            analytics: true,
          },
        },
      },
    });

    if (!card) {
      throw HttpError.notFound("Card not found");
    }

    if (card.userId !== userId) {
      throw HttpError.forbidden("You don't have access to this card");
    }

    return {
      ...card,
      totalViews: card._count.analytics,
    };
  }

  /**
   * Get card by slug (public access)
   */
  async getCardBySlug(slug: string) {
    const card = await prisma.card.findUnique({
      where: { slug },
      include: {
        template: true,
        user: {
          select: {
            id: true,
            name: true,
            planType: true,
          },
        },
      },
    });

    if (!card) {
      throw HttpError.notFound("Card not found");
    }

    if (card.status !== "PUBLISHED") {
      throw HttpError.notFound("Card is not published");
    }

    return card;
  }

  /**
   * Create a new card
   */
  async createCard(userId: string, data: CreateCardData) {
    // Check plan limits
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { planType: true },
    });

    if (!user) {
      throw HttpError.notFound("User not found");
    }

    const cardCount = await prisma.card.count({ where: { userId } });
    const limit = CARD_LIMITS[user.planType];

    if (cardCount >= limit) {
      throw HttpError.forbidden(
        `You've reached the maximum of ${limit} card${limit === 1 ? "" : "s"} for your ${user.planType} plan. Upgrade to create more.`,
      );
    }

    // Verify template exists and is active
    const template = await prisma.template.findUnique({
      where: { id: data.templateId },
      select: { id: true, planRequired: true, isActive: true },
    });

    if (!template) {
      throw HttpError.notFound("Template not found");
    }

    if (!template.isActive) {
      throw HttpError.badRequest("This template is no longer available");
    }

    // Check template plan access
    const planRank: Record<PlanType, number> = {
      BASIC: 0,
      PRO: 1,
      CUSTOM: 2,
    };

    if (planRank[user.planType] < planRank[template.planRequired]) {
      throw HttpError.forbidden(
        `This template requires a ${template.planRequired} plan or higher`,
      );
    }

    // Generate or validate slug
    let cardSlug: string;
    if (data.slug) {
      // Check if custom slug is available
      const existing = await prisma.card.findUnique({
        where: { slug: data.slug },
      });
      if (existing) {
        throw HttpError.conflict("This URL slug is already taken");
      }
      cardSlug = data.slug;
    } else {
      // Auto-generate from display name
      const displayName =
        (data.profileData as { displayName?: string })?.displayName || "card";

      // Retry slug generation up to 5 times to handle collisions
      let attempts = 0;
      cardSlug = generateSlug(displayName, true);
      while (attempts < 5) {
        const existing = await prisma.card.findUnique({
          where: { slug: cardSlug },
          select: { id: true },
        });
        if (!existing) break;
        cardSlug = generateSlug(displayName, true);
        attempts++;
      }
    }

    const card = await prisma.card.create({
      data: {
        userId,
        templateId: data.templateId,
        slug: cardSlug,
        profileData: data.profileData as Prisma.JsonObject,
        styleData: data.styleData
          ? (data.styleData as Prisma.JsonObject)
          : undefined,
        status: "DRAFT",
      },
      include: {
        template: {
          select: {
            id: true,
            name: true,
            slug: true,
            thumbnailUrl: true,
            planRequired: true,
          },
        },
      },
    });

    return card;
  }

  /**
   * Update a card
   */
  async updateCard(id: string, userId: string, data: UpdateCardData) {
    const card = await prisma.card.findUnique({
      where: { id },
    });

    if (!card) {
      throw HttpError.notFound("Card not found");
    }

    if (card.userId !== userId) {
      throw HttpError.forbidden("You don't have access to this card");
    }

    // If slug is being changed, check availability
    if (data.slug && data.slug !== card.slug) {
      const existing = await prisma.card.findUnique({
        where: { slug: data.slug },
      });
      if (existing) {
        throw HttpError.conflict("This URL slug is already taken");
      }
    }

    const updateData: Prisma.CardUpdateInput = {};

    if (data.slug) {
      updateData.slug = data.slug;
    }
    if (data.profileData) {
      updateData.profileData = data.profileData as Prisma.JsonObject;
    }
    if (data.styleData !== undefined) {
      updateData.styleData = data.styleData
        ? (data.styleData as Prisma.JsonObject)
        : Prisma.DbNull;
    }

    const updated = await prisma.card.update({
      where: { id },
      data: updateData,
      include: {
        template: {
          select: {
            id: true,
            name: true,
            slug: true,
            thumbnailUrl: true,
            planRequired: true,
            templateData: true,
          },
        },
      },
    });

    return updated;
  }

  /**
   * Delete a card
   */
  async deleteCard(id: string, userId: string) {
    const card = await prisma.card.findUnique({
      where: { id },
    });

    if (!card) {
      throw HttpError.notFound("Card not found");
    }

    if (card.userId !== userId) {
      throw HttpError.forbidden("You don't have access to this card");
    }

    await prisma.card.delete({ where: { id } });

    return { message: "Card deleted successfully" };
  }

  /**
   * Publish a card
   */
  async publishCard(id: string, userId: string) {
    const card = await prisma.card.findUnique({
      where: { id },
    });

    if (!card) {
      throw HttpError.notFound("Card not found");
    }

    if (card.userId !== userId) {
      throw HttpError.forbidden("You don't have access to this card");
    }

    if (card.status === "PUBLISHED") {
      throw HttpError.badRequest("Card is already published");
    }

    const published = await prisma.card.update({
      where: { id },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
      include: {
        template: {
          select: {
            id: true,
            name: true,
            slug: true,
            thumbnailUrl: true,
          },
        },
      },
    });

    // Auto-generate QR code and persist to Cloudinary
    try {
      await qrService.generateAndPersist(published.slug, published.id);
    } catch {
      // Non-blocking: card is still published even if QR upload fails
    }

    return published;
  }

  /**
   * Unpublish a card
   */
  async unpublishCard(id: string, userId: string) {
    const card = await prisma.card.findUnique({
      where: { id },
    });

    if (!card) {
      throw HttpError.notFound("Card not found");
    }

    if (card.userId !== userId) {
      throw HttpError.forbidden("You don't have access to this card");
    }

    if (card.status !== "PUBLISHED") {
      throw HttpError.badRequest("Card is not currently published");
    }

    const unpublished = await prisma.card.update({
      where: { id },
      data: {
        status: "UNPUBLISHED",
      },
      include: {
        template: {
          select: {
            id: true,
            name: true,
            slug: true,
            thumbnailUrl: true,
          },
        },
      },
    });

    return unpublished;
  }

  /**
   * Clone a card
   */
  async cloneCard(id: string, userId: string) {
    const card = await prisma.card.findUnique({
      where: { id },
      include: { template: { select: { planRequired: true } } },
    });

    if (!card) {
      throw HttpError.notFound("Card not found");
    }

    if (card.userId !== userId) {
      throw HttpError.forbidden("You don't have access to this card");
    }

    // Check plan limits
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { planType: true },
    });

    if (!user) {
      throw HttpError.notFound("User not found");
    }

    const cardCount = await prisma.card.count({ where: { userId } });
    const limit = CARD_LIMITS[user.planType];

    if (cardCount >= limit) {
      throw HttpError.forbidden(
        `You've reached the maximum of ${limit} card${limit === 1 ? "" : "s"} for your ${user.planType} plan. Upgrade to create more.`,
      );
    }

    const displayName =
      ((card.profileData as Record<string, unknown>)?.displayName as string) ||
      "card";
    const newSlug = generateSlug(`${displayName}-copy`, true);

    const clone = await prisma.card.create({
      data: {
        userId,
        templateId: card.templateId,
        slug: newSlug,
        profileData: card.profileData as Prisma.JsonObject,
        styleData: card.styleData
          ? (card.styleData as Prisma.JsonObject)
          : undefined,
        status: "DRAFT",
      },
      include: {
        template: {
          select: {
            id: true,
            name: true,
            slug: true,
            thumbnailUrl: true,
            planRequired: true,
          },
        },
      },
    });

    return clone;
  }

  /**
   * Check if a slug is available
   */
  async checkSlug(slug: string) {
    const existing = await prisma.card.findUnique({
      where: { slug },
      select: { id: true },
    });

    return {
      slug,
      available: !existing,
    };
  }

  /**
   * Get card statistics for a user
   */
  async getCardStats(userId: string) {
    const [total, published, draft, unpublished, totalViews] =
      await Promise.all([
        prisma.card.count({ where: { userId } }),
        prisma.card.count({ where: { userId, status: "PUBLISHED" } }),
        prisma.card.count({ where: { userId, status: "DRAFT" } }),
        prisma.card.count({ where: { userId, status: "UNPUBLISHED" } }),
        prisma.cardAnalytics.count({
          where: { card: { userId }, eventType: "view" },
        }),
      ]);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { planType: true },
    });

    return {
      total,
      published,
      draft,
      unpublished,
      totalViews,
      cardLimit: CARD_LIMITS[user?.planType || "BASIC"],
    };
  }

  /**
   * Suggest available slugs based on a display name
   */
  async suggestSlugs(baseName: string, count: number = 3) {
    const suggestions: string[] = [];

    for (let i = 0; i < count + 5; i++) {
      const slug = generateSlug(baseName, true);
      const existing = await prisma.card.findUnique({
        where: { slug },
        select: { id: true },
      });
      if (!existing) {
        suggestions.push(slug);
      }
      if (suggestions.length >= count) break;
    }

    return suggestions;
  }

  /**
   * Generate QR code for a published card
   */
  async getQRCode(cardId: string, userId: string, opts: QROptions = {}) {
    const card = await prisma.card.findUnique({ where: { id: cardId } });

    if (!card) throw HttpError.notFound("Card not found");
    if (card.userId !== userId) throw HttpError.forbidden("Not your card");
    if (card.status !== "PUBLISHED")
      throw HttpError.badRequest("Card must be published to generate QR code");

    const portfolioUrl = qrService.portfolioUrl(card.slug);
    return qrService.generate(portfolioUrl, opts);
  }
}

export default new CardsService();
