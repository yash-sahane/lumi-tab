import { Router } from "express";
import notificationsController from "../controllers/notifications.controller";
import { authenticate } from "../middleware/auth";
import { apiLimiter } from "../middleware/rateLimiter";

const router = Router();

router.use(authenticate);
router.use(apiLimiter);

// Static routes BEFORE parametric routes
router.get("/", notificationsController.getNotifications);
router.get("/unread-count", notificationsController.getUnreadCount);
router.patch("/read-all", notificationsController.markAllAsRead);
router.delete("/read", notificationsController.deleteReadNotifications);

// Parametric routes
router.patch("/:id/read", notificationsController.markAsRead);
router.delete("/:id", notificationsController.deleteNotification);

export default router;
