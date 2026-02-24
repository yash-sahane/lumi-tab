import { prisma } from "../config/database";
import { logger } from "../utils";
import type { Prisma } from "@prisma/client";

// ==================== TYPES ====================

interface GeoData {
  country: string | null;
  city: string | null;
}

interface AnalyticsSummary {
  totalViews: number;
  totalClicks: number;
  totalScans: number;
  uniqueVisitors: number;
  viewsByDay: { date: string; count: number }[];
  clicksByType: { type: string; count: number }[];
  topCountries: { country: string; count: number }[];
  recentEvents: {
    id: string;
    eventType: string;
    country: string | null;
    city: string | null;
    createdAt: Date;
  }[];
}

interface OverviewStats {
  totalCards: number;
  totalViews: number;
  totalClicks: number;
  totalScans: number;
  viewsTrend: number; // percentage change from previous period
  topCards: {
    id: string;
    slug: string;
    displayName: string;
    views: number;
    clicks: number;
  }[];
  viewsByDay: { date: string; count: number }[];
}

// ==================== SIMPLE IN-MEMORY CACHE ====================

const cache = new Map<string, { data: unknown; expiry: number }>();

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry || entry.expiry < Date.now()) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCache(key: string, data: unknown, ttlMs: number) {
  cache.set(key, { data, expiry: Date.now() + ttlMs });
}

// Clean cache every 5 minutes
setInterval(
  () => {
    const now = Date.now();
    for (const [key, entry] of cache) {
      if (entry.expiry < now) cache.delete(key);
    }
  },
  5 * 60 * 1000,
);

// ==================== SERVICE ====================

class AnalyticsService {
  /**
   * Track an analytics event with optional geolocation
   */
  async trackEvent(
    cardId: string,
    eventType: string,
    eventData?: Record<string, unknown>,
    ipAddress?: string,
    userAgent?: string,
  ) {
    // Resolve geo data asynchronously (best effort)
    let geo: GeoData = { country: null, city: null };
    if (ipAddress && ipAddress !== "::1" && ipAddress !== "127.0.0.1") {
      geo = await this.resolveGeo(ipAddress);
    }

    await prisma.cardAnalytics.create({
      data: {
        cardId,
        eventType,
        eventData: (eventData as Prisma.InputJsonValue) ?? undefined,
        ipAddress: ipAddress ?? null,
        userAgent: userAgent ?? null,
        country: geo.country,
        city: geo.city,
      },
    });
  }

  /**
   * Get analytics for a specific card
   */
  async getCardAnalytics(
    cardId: string,
    userId: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<AnalyticsSummary> {
    // Verify ownership
    const card = await prisma.card.findFirst({
      where: { id: cardId, userId },
      select: { id: true },
    });
    if (!card) {
      throw new Error("Card not found");
    }

    const cacheKey = `analytics:card:${cardId}:${startDate?.toISOString() || "all"}:${endDate?.toISOString() || "all"}`;
    const cached = getCached<AnalyticsSummary>(cacheKey);
    if (cached) return cached;

    const dateFilter: Prisma.CardAnalyticsWhereInput = {
      cardId,
      ...(startDate || endDate
        ? {
            createdAt: {
              ...(startDate ? { gte: startDate } : {}),
              ...(endDate ? { lte: endDate } : {}),
            },
          }
        : {}),
    };

    // Run aggregation queries in parallel
    const [
      totalViews,
      totalClicks,
      totalScans,
      uniqueVisitors,
      viewsByDay,
      clicksByType,
      topCountries,
      recentEvents,
    ] = await Promise.all([
      // Total views
      prisma.cardAnalytics.count({
        where: { ...dateFilter, eventType: "view" },
      }),
      // Total clicks (any click_*)
      prisma.cardAnalytics.count({
        where: { ...dateFilter, eventType: { startsWith: "click_" } },
      }),
      // Total scans
      prisma.cardAnalytics.count({
        where: { ...dateFilter, eventType: "scan" },
      }),
      // Unique visitors by IP
      prisma.cardAnalytics
        .findMany({
          where: { ...dateFilter, ipAddress: { not: null } },
          distinct: ["ipAddress"],
          select: { ipAddress: true },
        })
        .then((r) => r.length),
      // Views by day (last 30 days)
      this.getViewsByDay(cardId, startDate, endDate),
      // Clicks by type
      prisma.cardAnalytics.groupBy({
        by: ["eventType"],
        where: { ...dateFilter, eventType: { startsWith: "click_" } },
        _count: true,
        orderBy: { _count: { eventType: "desc" } },
      }),
      // Top countries
      prisma.cardAnalytics.groupBy({
        by: ["country"],
        where: { ...dateFilter, country: { not: null } },
        _count: true,
        orderBy: { _count: { country: "desc" } },
        take: 10,
      }),
      // Recent events (last 20)
      prisma.cardAnalytics.findMany({
        where: dateFilter,
        orderBy: { createdAt: "desc" },
        take: 20,
        select: {
          id: true,
          eventType: true,
          country: true,
          city: true,
          createdAt: true,
        },
      }),
    ]);

    const result: AnalyticsSummary = {
      totalViews,
      totalClicks,
      totalScans,
      uniqueVisitors,
      viewsByDay,
      clicksByType: clicksByType.map((c) => ({
        type: c.eventType,
        count: c._count,
      })),
      topCountries: topCountries
        .filter((c) => c.country)
        .map((c) => ({
          country: c.country!,
          count: c._count,
        })),
      recentEvents,
    };

    // Cache for 2 minutes
    setCache(cacheKey, result, 2 * 60 * 1000);

    return result;
  }

  /**
   * Get overview stats for all user's cards
   */
  async getOverviewStats(
    userId: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<OverviewStats> {
    const cacheKey = `analytics:overview:${userId}:${startDate?.toISOString() || "all"}:${endDate?.toISOString() || "all"}`;
    const cached = getCached<OverviewStats>(cacheKey);
    if (cached) return cached;

    // Get all user's cards
    const userCards = await prisma.card.findMany({
      where: { userId },
      select: {
        id: true,
        slug: true,
        profileData: true,
      },
    });

    const cardIds = userCards.map((c) => c.id);

    if (cardIds.length === 0) {
      return {
        totalCards: 0,
        totalViews: 0,
        totalClicks: 0,
        totalScans: 0,
        viewsTrend: 0,
        topCards: [],
        viewsByDay: [],
      };
    }

    const dateFilter: Prisma.CardAnalyticsWhereInput = {
      cardId: { in: cardIds },
      ...(startDate || endDate
        ? {
            createdAt: {
              ...(startDate ? { gte: startDate } : {}),
              ...(endDate ? { lte: endDate } : {}),
            },
          }
        : {}),
    };

    // Calculate previous period for trend
    let previousViews = 0;
    if (startDate && endDate) {
      const duration = endDate.getTime() - startDate.getTime();
      const prevStart = new Date(startDate.getTime() - duration);
      previousViews = await prisma.cardAnalytics.count({
        where: {
          cardId: { in: cardIds },
          eventType: "view",
          createdAt: { gte: prevStart, lt: startDate },
        },
      });
    }

    const [totalViews, totalClicks, totalScans, viewsByCard, viewsByDay] =
      await Promise.all([
        prisma.cardAnalytics.count({
          where: { ...dateFilter, eventType: "view" },
        }),
        prisma.cardAnalytics.count({
          where: { ...dateFilter, eventType: { startsWith: "click_" } },
        }),
        prisma.cardAnalytics.count({
          where: { ...dateFilter, eventType: "scan" },
        }),
        // Views per card for top cards
        prisma.cardAnalytics.groupBy({
          by: ["cardId"],
          where: { ...dateFilter, eventType: "view" },
          _count: true,
          orderBy: { _count: { eventType: "desc" } },
          take: 5,
        }),
        // Overall views by day
        this.getViewsByDayForCards(cardIds, startDate, endDate),
      ]);

    // Get click counts per card
    const clicksByCard = await prisma.cardAnalytics.groupBy({
      by: ["cardId"],
      where: { ...dateFilter, eventType: { startsWith: "click_" } },
      _count: true,
    });

    const clickMap = new Map(clicksByCard.map((c) => [c.cardId, c._count]));

    // Calculate trend
    const viewsTrend =
      previousViews > 0
        ? Math.round(((totalViews - previousViews) / previousViews) * 100)
        : totalViews > 0
          ? 100
          : 0;

    // Build top cards
    const topCards = viewsByCard.map((v) => {
      const card = userCards.find((c) => c.id === v.cardId);
      const pd = card?.profileData as Record<string, unknown> | undefined;
      return {
        id: v.cardId,
        slug: card?.slug || "",
        displayName: (pd?.displayName as string) || "Untitled",
        views: v._count,
        clicks: clickMap.get(v.cardId) || 0,
      };
    });

    const result: OverviewStats = {
      totalCards: userCards.length,
      totalViews,
      totalClicks,
      totalScans,
      viewsTrend,
      topCards,
      viewsByDay,
    };

    // Cache for 2 minutes
    setCache(cacheKey, result, 2 * 60 * 1000);

    return result;
  }

  /**
   * Export analytics events to CSV format
   */
  async exportCardAnalytics(
    cardId: string,
    userId: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<string> {
    // Verify ownership
    const card = await prisma.card.findFirst({
      where: { id: cardId, userId },
      select: { id: true },
    });
    if (!card) {
      throw new Error("Card not found");
    }

    const where: Prisma.CardAnalyticsWhereInput = {
      cardId,
      ...(startDate || endDate
        ? {
            createdAt: {
              ...(startDate ? { gte: startDate } : {}),
              ...(endDate ? { lte: endDate } : {}),
            },
          }
        : {}),
    };

    const events = await prisma.cardAnalytics.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        eventType: true,
        country: true,
        city: true,
        createdAt: true,
      },
      take: 10000, // Limit to 10k rows
    });

    // Build CSV
    const header = "Date,Event Type,Country,City";
    const rows = events.map(
      (e) =>
        `${e.createdAt.toISOString()},${e.eventType},${e.country || ""},${e.city || ""}`,
    );

    return [header, ...rows].join("\n");
  }

  // ==================== PRIVATE HELPERS ====================

  /**
   * Resolve geolocation from IP using ip-api.com (free, no API key)
   */
  private async resolveGeo(ip: string): Promise<GeoData> {
    const cacheKey = `geo:${ip}`;
    const cached = getCached<GeoData>(cacheKey);
    if (cached) return cached;

    try {
      const response = await fetch(
        `http://ip-api.com/json/${ip}?fields=status,country,city`,
        { signal: AbortSignal.timeout(2000) },
      );

      if (!response.ok) {
        return { country: null, city: null };
      }

      const data = (await response.json()) as {
        status: string;
        country?: string;
        city?: string;
      };

      if (data.status !== "success") {
        return { country: null, city: null };
      }

      const geo: GeoData = {
        country: data.country || null,
        city: data.city || null,
      };

      // Cache geo for 24 hours
      setCache(cacheKey, geo, 24 * 60 * 60 * 1000);

      return geo;
    } catch (err) {
      logger.debug(`Geo lookup failed for ${ip}: ${err}`);
      return { country: null, city: null };
    }
  }

  /**
   * Get view counts grouped by day for a single card
   */
  private async getViewsByDay(
    cardId: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<{ date: string; count: number }[]> {
    const effectiveStart =
      startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const effectiveEnd = endDate || new Date();

    const results = await prisma.$queryRaw<{ date: string; count: bigint }[]>`
      SELECT DATE("createdAt") as date, COUNT(*)::int as count
      FROM "CardAnalytics"
      WHERE "cardId" = ${cardId}
        AND "eventType" = 'view'
        AND "createdAt" >= ${effectiveStart}
        AND "createdAt" <= ${effectiveEnd}
      GROUP BY DATE("createdAt")
      ORDER BY date ASC
    `;

    return results.map((r) => ({
      date: new Date(r.date).toISOString().split("T")[0],
      count: Number(r.count),
    }));
  }

  /**
   * Get view counts grouped by day for multiple cards
   */
  private async getViewsByDayForCards(
    cardIds: string[],
    startDate?: Date,
    endDate?: Date,
  ): Promise<{ date: string; count: number }[]> {
    if (cardIds.length === 0) return [];

    const effectiveStart =
      startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const effectiveEnd = endDate || new Date();

    const results = await prisma.$queryRaw<{ date: string; count: bigint }[]>`
      SELECT DATE("createdAt") as date, COUNT(*)::int as count
      FROM "CardAnalytics"
      WHERE "cardId" = ANY(${cardIds})
        AND "eventType" = 'view'
        AND "createdAt" >= ${effectiveStart}
        AND "createdAt" <= ${effectiveEnd}
      GROUP BY DATE("createdAt")
      ORDER BY date ASC
    `;

    return results.map((r) => ({
      date: new Date(r.date).toISOString().split("T")[0],
      count: Number(r.count),
    }));
  }
}

export default new AnalyticsService();
