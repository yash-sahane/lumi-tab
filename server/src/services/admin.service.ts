import { Prisma, UserRole, PlanType } from "@prisma/client";
import { prisma } from "../config";
import { HttpError } from "../middleware/errorHandler";
import { generateTokens } from "../middleware/auth";

// ─── interfaces ─────────────────────────────────────────────────────────────

interface AdminStats {
  totalUsers: number;
  activeSubscriptions: number;
  totalCards: number;
  publishedCards: number;
  pendingRequests: number;
  monthlyRevenue: number;
  recentSignups: {
    id: string;
    email: string;
    name: string | null;
    planType: string;
    createdAt: Date;
  }[];
  usersByPlan: { plan: string; count: number }[];
}

interface UserListFilters {
  search?: string;
  role?: UserRole;
  planType?: PlanType;
  page?: number;
  limit?: number;
}

interface UpdateUserData {
  name?: string;
  role?: UserRole;
  planType?: PlanType;
  emailVerified?: boolean;
}

// ─── service ────────────────────────────────────────────────────────────────

class AdminService {
  /**
   * Get admin dashboard statistics
   */
  async getStats(): Promise<AdminStats> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalUsers,
      activeSubscriptions,
      totalCards,
      publishedCards,
      pendingRequests,
      monthlyPayments,
      recentSignups,
      planCounts,
    ] = await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.subscription.count({ where: { status: "ACTIVE" } }),
      prisma.card.count(),
      prisma.card.count({ where: { status: "PUBLISHED" } }),
      prisma.customRequest.count({ where: { status: "PENDING" } }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: {
          status: "succeeded",
          createdAt: { gte: startOfMonth },
        },
      }),
      prisma.user.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          email: true,
          name: true,
          planType: true,
          createdAt: true,
        },
      }),
      prisma.user.groupBy({
        by: ["planType"],
        _count: true,
        where: { deletedAt: null },
      }),
    ]);

    return {
      totalUsers,
      activeSubscriptions,
      totalCards,
      publishedCards,
      pendingRequests,
      monthlyRevenue: monthlyPayments._sum.amount ?? 0,
      recentSignups,
      usersByPlan: planCounts.map((pc) => ({
        plan: pc.planType,
        count: pc._count,
      })),
    };
  }

  /**
   * List all users with filtering and pagination
   */
  async getUsers(filters: UserListFilters = {}) {
    const { search, role, planType, page = 1, limit = 20 } = filters;

    const where: Prisma.UserWhereInput = { deletedAt: null };

    if (search) {
      where.OR = [
        { email: { contains: search, mode: "insensitive" } },
        { name: { contains: search, mode: "insensitive" } },
      ];
    }
    if (role) where.role = role;
    if (planType) where.planType = planType;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          avatarUrl: true,
          role: true,
          planType: true,
          emailVerified: true,
          createdAt: true,
          _count: {
            select: { cards: true, customRequests: true },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      users,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  /**
   * Get a single user with extended details (for admin detail page)
   */
  async getUserById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        role: true,
        planType: true,
        emailVerified: true,
        stripeCustomerId: true,
        createdAt: true,
        updatedAt: true,
        subscription: {
          select: {
            id: true,
            status: true,
            currentPeriodEnd: true,
            cancelAtPeriodEnd: true,
          },
        },
        _count: {
          select: {
            cards: true,
            customRequests: true,
            notifications: true,
          },
        },
        cards: {
          select: {
            id: true,
            slug: true,
            status: true,
            profileData: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
          take: 5,
        },
        customRequests: {
          select: {
            id: true,
            description: true,
            status: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
    });

    if (!user) {
      throw HttpError.notFound("User not found");
    }

    return user;
  }

  /**
   * Update a user (admin override)
   */
  async updateUser(id: string, data: UpdateUserData) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw HttpError.notFound("User not found");

    const updated = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        planType: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updated;
  }

  /**
   * Soft-delete a user
   */
  async deleteUser(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw HttpError.notFound("User not found");
    if (user.role === "ADMIN") {
      throw HttpError.badRequest("Cannot delete an admin user");
    }

    await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  /**
   * Impersonate a user — returns tokens that let the admin browse as the user
   */
  async impersonateUser(adminId: string, targetUserId: string) {
    const target = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: { id: true, email: true, role: true, name: true },
    });

    if (!target) throw HttpError.notFound("User not found");
    if (target.role === "ADMIN") {
      throw HttpError.badRequest("Cannot impersonate another admin");
    }

    // Generate tokens for the target user
    const tokens = generateTokens({
      id: target.id,
      email: target.email,
      role: target.role,
    });

    // Audit log
    await this.createAuditLog(adminId, {
      action: "impersonate",
      entityType: "user",
      entityId: target.id,
      targetId: target.id,
      metadata: { targetEmail: target.email, targetName: target.name },
    });

    return {
      user: target,
      accessToken: tokens.accessToken,
    };
  }

  // ─── audit logs ─────────────────────────────────────────────────────────

  /**
   * Create an audit log entry
   */
  async createAuditLog(
    actorId: string,
    data: {
      action: string;
      entityType: string;
      entityId?: string;
      targetId?: string;
      metadata?: Record<string, unknown>;
      ipAddress?: string;
    },
  ) {
    return prisma.auditLog.create({
      data: {
        actorId,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        targetId: data.targetId,
        metadata: data.metadata
          ? (data.metadata as Prisma.InputJsonValue)
          : undefined,
        ipAddress: data.ipAddress,
      },
    });
  }

  /**
   * List audit logs with pagination
   */
  async getAuditLogs(
    filters: { action?: string; page?: number; limit?: number } = {},
  ) {
    const { action, page = 1, limit = 30 } = filters;

    const where: Prisma.AuditLogWhereInput = {};
    if (action) where.action = action;

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          actor: { select: { id: true, email: true, name: true } },
          target: { select: { id: true, email: true, name: true } },
        },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }
}

export default new AdminService();
