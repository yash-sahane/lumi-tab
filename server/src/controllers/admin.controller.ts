import { Request, Response } from "express";
import adminService from "../services/admin.service";
import { asyncHandler, ApiResponse } from "../utils";
import { AuthenticatedRequest } from "../middleware/auth";

function getAdminId(req: Request): string {
  return (req as AuthenticatedRequest).user!.userId;
}

class AdminController {
  /**
   * GET /admin/stats - Dashboard statistics
   */
  getStats = asyncHandler(async (_req: Request, res: Response) => {
    const stats = await adminService.getStats();
    ApiResponse.success(res, stats);
  });

  /**
   * GET /admin/users - List all users
   */
  getUsers = asyncHandler(async (req: Request, res: Response) => {
    const { search, role, planType, page, limit } = req.query;

    const filters: Record<string, unknown> = {};
    if (search && typeof search === "string") filters.search = search;
    if (role && typeof role === "string") filters.role = role;
    if (planType && typeof planType === "string") filters.planType = planType;
    if (page) filters.page = Number(page);
    if (limit) filters.limit = Number(limit);

    const result = await adminService.getUsers(filters as any);
    ApiResponse.success(res, result.users, undefined, 200, result.meta);
  });

  /**
   * GET /admin/users/:id - Get user details
   */
  getUserById = asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const user = await adminService.getUserById(id);
    ApiResponse.success(res, user);
  });

  /**
   * PATCH /admin/users/:id - Update user
   */
  updateUser = asyncHandler(async (req: Request, res: Response) => {
    const adminId = getAdminId(req);
    const id = req.params.id as string;
    const updated = await adminService.updateUser(id, req.body);

    // Audit log
    await adminService.createAuditLog(adminId, {
      action: "update_user",
      entityType: "user",
      entityId: id,
      targetId: id,
      metadata: { changes: req.body },
      ipAddress: req.ip,
    });

    ApiResponse.success(res, updated, "User updated");
  });

  /**
   * DELETE /admin/users/:id - Soft-delete user
   */
  deleteUser = asyncHandler(async (req: Request, res: Response) => {
    const adminId = getAdminId(req);
    const id = req.params.id as string;
    await adminService.deleteUser(id);

    await adminService.createAuditLog(adminId, {
      action: "delete_user",
      entityType: "user",
      entityId: id,
      targetId: id,
      ipAddress: req.ip,
    });

    ApiResponse.success(res, null, "User deleted");
  });

  /**
   * POST /admin/users/:id/impersonate - Impersonate a user
   */
  impersonateUser = asyncHandler(async (req: Request, res: Response) => {
    const adminId = getAdminId(req);
    const result = await adminService.impersonateUser(
      adminId,
      req.params.id as string,
    );
    ApiResponse.success(res, result, "Impersonation started");
  });

  /**
   * GET /admin/audit-logs - List audit logs
   */
  getAuditLogs = asyncHandler(async (req: Request, res: Response) => {
    const { action, page, limit } = req.query;
    const filters: Record<string, unknown> = {};
    if (action && typeof action === "string") filters.action = action;
    if (page) filters.page = Number(page);
    if (limit) filters.limit = Number(limit);

    const result = await adminService.getAuditLogs(filters as any);
    ApiResponse.success(res, result.logs, undefined, 200, result.meta);
  });
}

export default new AdminController();
