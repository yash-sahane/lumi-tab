import { CustomRequestStatus, Prisma } from "@prisma/client";
import { prisma } from "../config";
import { HttpError } from "../middleware/errorHandler";
import notificationsService from "./notifications.service";

interface CreateRequestData {
  description: string;
  attachments?: { url: string; filename: string }[];
  desiredDueDate?: string;
  budget?: string;
  notes?: string;
}

interface UpdateRequestData {
  status?: CustomRequestStatus;
  adminNotes?: string;
}

interface RequestFilters {
  status?: CustomRequestStatus;
  page?: number;
  limit?: number;
}

// Valid status transitions: what each status can move to
const VALID_TRANSITIONS: Record<CustomRequestStatus, CustomRequestStatus[]> = {
  PENDING: ["ACCEPTED", "REJECTED"],
  ACCEPTED: ["IN_PROGRESS", "REJECTED"],
  IN_PROGRESS: ["COMPLETED", "REJECTED"],
  COMPLETED: [],
  REJECTED: [],
};

class RequestsService {
  /**
   * Create a new custom design request (user)
   */
  async createRequest(userId: string, data: CreateRequestData) {
    // Limit active requests per user to prevent abuse (max 5 non-terminal)
    const activeCount = await prisma.customRequest.count({
      where: {
        userId,
        status: { in: ["PENDING", "ACCEPTED", "IN_PROGRESS"] },
      },
    });

    if (activeCount >= 5) {
      throw HttpError.badRequest(
        "You can have at most 5 active requests. Please wait for existing requests to be completed or rejected.",
      );
    }

    const request = await prisma.customRequest.create({
      data: {
        userId,
        description: data.description,
        attachments: data.attachments
          ? (data.attachments as Prisma.InputJsonValue)
          : Prisma.JsonNull,
        desiredDueDate: data.desiredDueDate
          ? new Date(data.desiredDueDate)
          : null,
        budget: data.budget || null,
        notes: data.notes || null,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // Notify admins of new request (fire-and-forget, non-blocking)
    notificationsService
      .notifyCustomRequestReceived(userId, request.id)
      .catch(() => {});

    return request;
  }

  /**
   * List requests for a specific user
   */
  async getUserRequests(userId: string, filters: RequestFilters = {}) {
    const { status, page = 1, limit = 20 } = filters;

    const where: Prisma.CustomRequestWhereInput = { userId };
    if (status) where.status = status;

    const [requests, total] = await Promise.all([
      prisma.customRequest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.customRequest.count({ where }),
    ]);

    return {
      requests,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get a single request by ID (user - ownership check)
   */
  async getUserRequestById(id: string, userId: string) {
    const request = await prisma.customRequest.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!request) {
      throw HttpError.notFound("Request not found");
    }

    if (request.userId !== userId) {
      throw HttpError.forbidden("You can only view your own requests");
    }

    return request;
  }

  /**
   * List all requests (admin) with pagination and filters
   */
  async getAllRequests(filters: RequestFilters = {}) {
    const { status, page = 1, limit = 20 } = filters;

    const where: Prisma.CustomRequestWhereInput = {};
    if (status) where.status = status;

    const [requests, total] = await Promise.all([
      prisma.customRequest.findMany({
        where,
        include: {
          user: {
            select: { id: true, name: true, email: true, planType: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.customRequest.count({ where }),
    ]);

    return {
      requests,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get a single request by ID (admin - no ownership check)
   */
  async getRequestById(id: string) {
    const request = await prisma.customRequest.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            planType: true,
            avatarUrl: true,
          },
        },
      },
    });

    if (!request) {
      throw HttpError.notFound("Request not found");
    }

    return request;
  }

  /**
   * Update request status (admin)
   */
  async updateRequestStatus(id: string, data: UpdateRequestData) {
    const request = await prisma.customRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw HttpError.notFound("Request not found");
    }

    // Validate status transition
    if (data.status) {
      const allowed = VALID_TRANSITIONS[request.status];
      if (!allowed.includes(data.status)) {
        throw HttpError.badRequest(
          `Cannot transition from ${request.status} to ${data.status}. Allowed transitions: ${allowed.join(", ") || "none (terminal state)"}`,
        );
      }
    }

    const updateData: Prisma.CustomRequestUpdateInput = {};

    if (data.status) {
      updateData.status = data.status;
      if (data.status === "COMPLETED") {
        updateData.completedAt = new Date();
      }
    }

    if (data.adminNotes !== undefined) {
      updateData.adminNotes = data.adminNotes;
    }

    const updated = await prisma.customRequest.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: { id: true, name: true, email: true, planType: true },
        },
      },
    });

    // Notify the request owner of status change (fire-and-forget, non-blocking)
    if (data.status) {
      notificationsService
        .notifyCustomRequestStatusChanged(
          updated.userId,
          id,
          data.status,
          data.adminNotes,
        )
        .catch(() => {});
    }

    return updated;
  }

  /**
   * Assign request to an admin
   */
  async assignRequest(id: string, adminId: string) {
    const request = await prisma.customRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw HttpError.notFound("Request not found");
    }

    if (request.status === "COMPLETED" || request.status === "REJECTED") {
      throw HttpError.badRequest(
        "Cannot assign a request that is already completed or rejected",
      );
    }

    // Verify admin exists and is actually an admin
    const admin = await prisma.user.findUnique({
      where: { id: adminId },
      select: { id: true, role: true, name: true },
    });

    if (!admin || admin.role !== "ADMIN") {
      throw HttpError.badRequest("Invalid admin user");
    }

    const updated = await prisma.customRequest.update({
      where: { id },
      data: {
        assignedAdminId: adminId,
        // If still PENDING, auto-accept on assignment
        ...(request.status === "PENDING" ? { status: "ACCEPTED" } : {}),
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, planType: true },
        },
      },
    });

    return updated;
  }

  /**
   * Deliver a template for a request (admin)
   */
  async deliverTemplate(id: string, templateId: string) {
    const request = await prisma.customRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw HttpError.notFound("Request not found");
    }

    if (request.status === "COMPLETED" || request.status === "REJECTED") {
      throw HttpError.badRequest(
        "Cannot deliver to a request that is already completed or rejected",
      );
    }

    // Verify template exists
    const template = await prisma.template.findUnique({
      where: { id: templateId },
      select: { id: true, name: true },
    });

    if (!template) {
      throw HttpError.notFound("Template not found");
    }

    const updated = await prisma.customRequest.update({
      where: { id },
      data: {
        deliveredTemplateId: templateId,
        status: "COMPLETED",
        completedAt: new Date(),
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, planType: true },
        },
      },
    });

    return updated;
  }

  /**
   * Get request counts by status (admin dashboard helper)
   */
  async getRequestStats() {
    const [pending, accepted, inProgress, completed, rejected, total] =
      await Promise.all([
        prisma.customRequest.count({ where: { status: "PENDING" } }),
        prisma.customRequest.count({ where: { status: "ACCEPTED" } }),
        prisma.customRequest.count({ where: { status: "IN_PROGRESS" } }),
        prisma.customRequest.count({ where: { status: "COMPLETED" } }),
        prisma.customRequest.count({ where: { status: "REJECTED" } }),
        prisma.customRequest.count(),
      ]);

    return { pending, accepted, inProgress, completed, rejected, total };
  }
}

export default new RequestsService();
