import bcrypt from "bcryptjs";
import { prisma } from "../config";
import { HttpError } from "../middleware/errorHandler";
import type { UserPublic, ProfileData } from "../types";

// ─── Types ───────────────────────────────────────────────────────────────────

interface UpdateProfileData {
  name?: string;
  avatarUrl?: string | null;
}

interface ExportedUserData {
  account: {
    id: string;
    email: string;
    name: string | null;
    avatarUrl: string | null;
    role: string;
    planType: string;
    emailVerified: boolean;
    createdAt: string;
  };
  subscription: {
    status: string;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
  } | null;
  cards: ExportedCard[];
  analytics: {
    totalScans: number;
    totalViews: number;
    totalClicks: number;
  };
  notifications: { title: string; message: string; createdAt: string }[];
  customRequests: {
    id: string;
    status: string;
    description: string;
    createdAt: string;
  }[];
  exportedAt: string;
}

interface ExportedCard {
  id: string;
  slug: string;
  status: string;
  profileData: ProfileData;
  styleData: unknown;
  templateName: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  analyticsCount: number;
}

// ─── Service ─────────────────────────────────────────────────────────────────

class UsersService {
  /**
   * Update the current user's profile (name, avatarUrl).
   */
  async updateProfile(
    userId: string,
    data: UpdateProfileData,
  ): Promise<UserPublic> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.deletedAt) {
      throw HttpError.notFound("User not found");
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        role: true,
        planType: true,
        emailVerified: true,
        createdAt: true,
      },
    });

    return {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      avatarUrl: updated.avatarUrl,
      role: updated.role,
      planType: updated.planType,
      emailVerified: updated.emailVerified,
      createdAt: updated.createdAt,
    };
  }

  /**
   * Export all user data as a JSON object.
   */
  async exportData(userId: string): Promise<ExportedUserData> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        subscription: true,
        cards: {
          include: {
            template: { select: { name: true } },
            _count: { select: { analytics: true } },
          },
        },
        notifications: {
          orderBy: { createdAt: "desc" },
          take: 100,
          select: { title: true, message: true, createdAt: true },
        },
        customRequests: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            status: true,
            description: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user || user.deletedAt) {
      throw HttpError.notFound("User not found");
    }

    // Aggregate analytics
    const analyticsAgg = await prisma.cardAnalytics.groupBy({
      by: ["eventType"],
      where: { card: { userId } },
      _count: { id: true },
    });

    const analyticsCounts: Record<string, number> = {};
    for (const row of analyticsAgg) {
      analyticsCounts[row.eventType] = row._count.id;
    }

    return {
      account: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        role: user.role,
        planType: user.planType,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt.toISOString(),
      },
      subscription: user.subscription
        ? {
            status: user.subscription.status,
            currentPeriodEnd:
              user.subscription.currentPeriodEnd?.toISOString() ?? null,
            cancelAtPeriodEnd: user.subscription.cancelAtPeriodEnd,
          }
        : null,
      cards: user.cards.map((card) => ({
        id: card.id,
        slug: card.slug,
        status: card.status,
        profileData: card.profileData as unknown as ProfileData,
        styleData: card.styleData,
        templateName: card.template.name,
        publishedAt: card.publishedAt?.toISOString() ?? null,
        createdAt: card.createdAt.toISOString(),
        updatedAt: card.updatedAt.toISOString(),
        analyticsCount: card._count.analytics,
      })),
      analytics: {
        totalScans: analyticsCounts["scan"] ?? 0,
        totalViews: analyticsCounts["view"] ?? 0,
        totalClicks:
          (analyticsCounts["click_email"] ?? 0) +
          (analyticsCounts["click_phone"] ?? 0) +
          (analyticsCounts["click_social"] ?? 0) +
          (analyticsCounts["click_portfolio"] ?? 0),
      },
      notifications: user.notifications.map((n) => ({
        title: n.title,
        message: n.message,
        createdAt: n.createdAt.toISOString(),
      })),
      customRequests: user.customRequests.map((r) => ({
        id: r.id,
        status: r.status,
        description: r.description,
        createdAt: r.createdAt.toISOString(),
      })),
      exportedAt: new Date().toISOString(),
    };
  }

  /**
   * Generate a vCard (VCF) string from the user's primary card (or first published card).
   */
  async exportVCard(userId: string): Promise<string> {
    const card = await prisma.card.findFirst({
      where: { userId, status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
    });

    if (!card) {
      throw HttpError.notFound("No published card found to export as vCard");
    }

    const profile = card.profileData as unknown as ProfileData;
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

    if (profile.socialLinks) {
      for (const link of profile.socialLinks) {
        lines.push(`X-SOCIALPROFILE;type=${link.platform}:${link.url}`);
      }
    }

    lines.push("END:VCARD");
    return lines.join("\r\n");
  }

  /**
   * Soft-delete the current user's account.
   * Requires password confirmation for security.
   */
  async deleteAccount(userId: string, password: string): Promise<void> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.deletedAt) {
      throw HttpError.notFound("User not found");
    }

    // Verify password (unless OAuth-only user with no password)
    if (user.passwordHash) {
      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (!isValid) {
        throw HttpError.unauthorized("Incorrect password");
      }
    }

    // Unpublish all cards
    await prisma.card.updateMany({
      where: { userId, status: "PUBLISHED" },
      data: { status: "UNPUBLISHED" },
    });

    // Invalidate all sessions
    await prisma.session.deleteMany({ where: { userId } });

    // Soft-delete the user
    await prisma.user.update({
      where: { id: userId },
      data: { deletedAt: new Date() },
    });
  }
}

export default new UsersService();
