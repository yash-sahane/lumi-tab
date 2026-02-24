import { NotificationType, Prisma } from "@prisma/client";
import { prisma } from "../config";
import { HttpError } from "../middleware/errorHandler";

interface CreateNotificationData {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, unknown>;
}

interface NotificationFilters {
  isRead?: boolean;
  type?: NotificationType;
  page?: number;
  limit?: number;
}

class NotificationsService {
  /**
   * Create a new notification for a user.
   * Called internally by other services (requests, billing, etc.)
   */
  async createNotification(data: CreateNotificationData) {
    return prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        title: data.title,
        message: data.message,
        data: data.data
          ? (data.data as Prisma.InputJsonValue)
          : Prisma.JsonNull,
      },
    });
  }

  /**
   * List notifications for a user
   */
  async getUserNotifications(
    userId: string,
    filters: NotificationFilters = {},
  ) {
    const { isRead, type, page = 1, limit = 20 } = filters;

    const where: Prisma.NotificationWhereInput = { userId };
    if (typeof isRead === "boolean") where.isRead = isRead;
    if (type) where.type = type;

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({ where: { userId, isRead: false } }),
    ]);

    return {
      notifications,
      unreadCount,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get unread notification count for a user (lightweight, for bell badge)
   */
  async getUnreadCount(userId: string): Promise<number> {
    return prisma.notification.count({
      where: { userId, isRead: false },
    });
  }

  /**
   * Mark a single notification as read
   */
  async markAsRead(id: string, userId: string) {
    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      throw HttpError.notFound("Notification not found");
    }

    if (notification.userId !== userId) {
      throw HttpError.forbidden("You can only update your own notifications");
    }

    if (notification.isRead) {
      return notification; // already read, no-op
    }

    return prisma.notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    });
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(userId: string): Promise<number> {
    const result = await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });

    return result.count;
  }

  /**
   * Delete a single notification
   */
  async deleteNotification(id: string, userId: string) {
    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      throw HttpError.notFound("Notification not found");
    }

    if (notification.userId !== userId) {
      throw HttpError.forbidden("You can only delete your own notifications");
    }

    await prisma.notification.delete({ where: { id } });
  }

  /**
   * Delete all read notifications for a user (optional cleanup)
   */
  async deleteReadNotifications(userId: string): Promise<number> {
    const result = await prisma.notification.deleteMany({
      where: { userId, isRead: true },
    });

    return result.count;
  }

  // ==================== NOTIFICATION FACTORY HELPERS ====================
  // These are called by other services to create domain-specific notifications

  async notifyCustomRequestReceived(userId: string, requestId: string) {
    return this.createNotification({
      userId,
      type: "CUSTOM_REQUEST",
      title: "Request Received",
      message:
        "Your custom design request has been received. We'll review it shortly.",
      data: { requestId },
    });
  }

  async notifyCustomRequestStatusChanged(
    userId: string,
    requestId: string,
    newStatus: string,
    adminNotes?: string,
  ) {
    const statusMessages: Record<string, { title: string; message: string }> = {
      ACCEPTED: {
        title: "Request Accepted",
        message:
          "Great news! Your custom design request has been accepted and is now queued for design.",
      },
      IN_PROGRESS: {
        title: "Design in Progress",
        message:
          "Our designers have started working on your custom card template.",
      },
      COMPLETED: {
        title: "Design Completed",
        message:
          "Your custom card template is ready! Check your request to apply it to a new card.",
      },
      REJECTED: {
        title: "Request Rejected",
        message: adminNotes
          ? `Your request was not accepted. Admin notes: ${adminNotes}`
          : "Your custom design request was not accepted. Please feel free to submit a new request.",
      },
    };

    const content = statusMessages[newStatus];
    if (!content) return null;

    return this.createNotification({
      userId,
      type: "CUSTOM_REQUEST",
      title: content.title,
      message: content.message,
      data: { requestId, status: newStatus },
    });
  }

  async notifyPaymentSuccess(
    userId: string,
    amount: number,
    currency: string,
    planType: string,
  ) {
    return this.createNotification({
      userId,
      type: "PAYMENT",
      title: "Payment Successful",
      message: `Your payment of ${currency} ${(amount / 100).toFixed(2)} has been processed. Enjoy your ${planType} plan!`,
      data: { amount, currency, planType },
    });
  }

  async notifyPaymentFailed(userId: string) {
    return this.createNotification({
      userId,
      type: "PAYMENT",
      title: "Payment Failed",
      message:
        "We were unable to process your payment. Please update your payment method to avoid service interruption.",
      data: {},
    });
  }

  async notifySubscriptionCancelled(userId: string) {
    return this.createNotification({
      userId,
      type: "PAYMENT",
      title: "Subscription Cancelled",
      message:
        "Your subscription has been cancelled. You will retain access until the end of your billing period.",
      data: {},
    });
  }

  async notifyWelcome(userId: string, name?: string) {
    return this.createNotification({
      userId,
      type: "SYSTEM",
      title: "Welcome to LumiTab!",
      message: `Hi ${name || "there"}! Welcome to LumiTab. Start by choosing a template and creating your first digital card.`,
      data: {},
    });
  }
}

export default new NotificationsService();
