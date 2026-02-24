import { Request, Response } from "express";
import notificationsService from "../services/notifications.service";
import { asyncHandler, ApiResponse } from "../utils";
import { AuthenticatedRequest } from "../middleware/auth";

function getUserId(req: Request): string {
  return (req as AuthenticatedRequest).user!.userId;
}

class NotificationsController {
  /**
   * GET /notifications - List user's notifications
   */
  getNotifications = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const { isRead, type, page, limit } = req.query;

    const filters: Record<string, unknown> = {};
    if (isRead === "true") filters.isRead = true;
    if (isRead === "false") filters.isRead = false;
    if (type && typeof type === "string") filters.type = type;
    if (page) filters.page = Number(page);
    if (limit) filters.limit = Number(limit);

    const result = await notificationsService.getUserNotifications(
      userId,
      filters as any,
    );

    ApiResponse.success(res, result.notifications, undefined, 200, {
      ...result.meta,
      unreadCount: result.unreadCount,
    });
  });

  /**
   * GET /notifications/unread-count - Get unread notification count
   */
  getUnreadCount = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const count = await notificationsService.getUnreadCount(userId);
    ApiResponse.success(res, { count });
  });

  /**
   * PATCH /notifications/:id/read - Mark a notification as read
   */
  markAsRead = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const id = req.params.id as string;
    const notification = await notificationsService.markAsRead(id, userId);
    ApiResponse.success(res, notification, "Notification marked as read");
  });

  /**
   * PATCH /notifications/read-all - Mark all notifications as read
   */
  markAllAsRead = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const count = await notificationsService.markAllAsRead(userId);
    ApiResponse.success(
      res,
      { count },
      `${count} notifications marked as read`,
    );
  });

  /**
   * DELETE /notifications/:id - Delete a notification
   */
  deleteNotification = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const id = req.params.id as string;
    await notificationsService.deleteNotification(id, userId);
    ApiResponse.success(res, null, "Notification deleted");
  });

  /**
   * DELETE /notifications/read - Delete all read notifications
   */
  deleteReadNotifications = asyncHandler(
    async (req: Request, res: Response) => {
      const userId = getUserId(req);
      const count = await notificationsService.deleteReadNotifications(userId);
      ApiResponse.success(
        res,
        { count },
        `${count} read notifications deleted`,
      );
    },
  );
}

export default new NotificationsController();
