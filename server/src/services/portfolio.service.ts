import { prisma } from "../config";
import { HttpError } from "../middleware/errorHandler";
import type { ProfileData, StyleData } from "../types";
import analyticsService from "./analytics.service";

export interface PublicPortfolioData {
  id: string;
  slug: string;
  status: string;
  profileData: ProfileData;
  styleData: StyleData | null;
  template: {
    id: string;
    name: string;
    slug: string;
    templateData: Record<string, unknown>;
  };
  publishedAt: string | null;
}

class PortfolioService {
  /**
   * Get public portfolio data by slug
   */
  async getPortfolio(slug: string): Promise<PublicPortfolioData> {
    const card = await prisma.card.findUnique({
      where: { slug },
      include: {
        template: {
          select: {
            id: true,
            name: true,
            slug: true,
            templateData: true,
          },
        },
      },
    });

    if (!card) {
      throw HttpError.notFound("Portfolio not found");
    }

    if (card.status !== "PUBLISHED") {
      throw HttpError.notFound("Portfolio not found");
    }

    return {
      id: card.id,
      slug: card.slug,
      status: card.status,
      profileData: card.profileData as unknown as ProfileData,
      styleData: card.styleData as unknown as StyleData | null,
      template: {
        id: card.template.id,
        name: card.template.name,
        slug: card.template.slug,
        templateData: card.template.templateData as Record<string, unknown>,
      },
      publishedAt: card.publishedAt?.toISOString() ?? null,
    };
  }

  /**
   * Track an analytics event for a portfolio (delegates to analytics service for geolocation)
   */
  async trackEvent(
    slug: string,
    eventType: string,
    eventData?: Record<string, unknown>,
    ipAddress?: string,
    userAgent?: string,
  ) {
    const card = await prisma.card.findUnique({
      where: { slug },
      select: { id: true, status: true },
    });

    if (!card || card.status !== "PUBLISHED") {
      // Silently ignore tracking for non-existent or unpublished cards
      return;
    }

    await analyticsService.trackEvent(
      card.id,
      eventType,
      eventData,
      ipAddress,
      userAgent,
    );
  }

  /**
   * Generate vCard string for a portfolio
   */
  generateVCard(profile: ProfileData): string {
    const lines: string[] = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${profile.displayName}`,
    ];

    if (profile.title) lines.push(`TITLE:${profile.title}`);
    if (profile.company) lines.push(`ORG:${profile.company}`);
    if (profile.email) lines.push(`EMAIL:${profile.email}`);
    if (profile.phone) lines.push(`TEL:${profile.phone}`);
    if (profile.website) lines.push(`URL:${profile.website}`);
    if (profile.location) lines.push(`ADR:;;${profile.location};;;;`);
    if (profile.bio) lines.push(`NOTE:${profile.bio.replace(/\n/g, "\\n")}`);

    // Add social links as URLs
    for (const link of profile.socialLinks || []) {
      lines.push(`URL;type=${link.platform}:${link.url}`);
    }

    lines.push("END:VCARD");
    return lines.join("\r\n");
  }
}

export default new PortfolioService();
