import { Request, Response } from "express";
import requestsService from "../services/requests.service";
import { asyncHandler, ApiResponse } from "../utils";
import { AuthenticatedRequest } from "../middleware/auth";

function getUserId(req: Request): string {
  return (req as AuthenticatedRequest).user!.userId;
}

class RequestsController {
  // ==================== USER ENDPOINTS ====================

  /**
   * POST /requests - Submit a new custom design request
   */
  createRequest = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const request = await requestsService.createRequest(userId, req.body);
    ApiResponse.created(res, request, "Custom request submitted successfully");
  });

  /**
   * GET /requests - List user's requests
   */
  getUserRequests = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const { status, page, limit } = req.query;

    const filters: Record<string, unknown> = {};
    if (status && typeof status === "string") filters.status = status;
    if (page) filters.page = Number(page);
    if (limit) filters.limit = Number(limit);

    const result = await requestsService.getUserRequests(
      userId,
      filters as any,
    );
    ApiResponse.success(res, result.requests, undefined, 200, result.meta);
  });

  /**
   * GET /requests/:id - Get a single request (user, ownership enforced)
   */
  getUserRequestById = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const id = req.params.id as string;
    const request = await requestsService.getUserRequestById(id, userId);
    ApiResponse.success(res, request);
  });

  // ==================== ADMIN ENDPOINTS ====================

  /**
   * GET /admin/requests - List all requests (admin)
   */
  getAllRequests = asyncHandler(async (req: Request, res: Response) => {
    const { status, page, limit } = req.query;

    const filters: Record<string, unknown> = {};
    if (status && typeof status === "string") filters.status = status;
    if (page) filters.page = Number(page);
    if (limit) filters.limit = Number(limit);

    const result = await requestsService.getAllRequests(filters as any);
    ApiResponse.success(res, result.requests, undefined, 200, result.meta);
  });

  /**
   * GET /admin/requests/stats - Get request counts by status
   */
  getRequestStats = asyncHandler(async (_req: Request, res: Response) => {
    const stats = await requestsService.getRequestStats();
    ApiResponse.success(res, stats);
  });

  /**
   * GET /admin/requests/:id - Get a single request (admin, no ownership check)
   */
  getRequestById = asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const request = await requestsService.getRequestById(id);
    ApiResponse.success(res, request);
  });

  /**
   * PUT /admin/requests/:id - Update request status and/or admin notes
   */
  updateRequest = asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const { status, adminNotes } = req.body;
    const updated = await requestsService.updateRequestStatus(id, {
      status,
      adminNotes,
    });
    ApiResponse.success(res, updated, "Request updated successfully");
  });

  /**
   * POST /admin/requests/:id/assign - Assign request to an admin
   */
  assignRequest = asyncHandler(async (req: Request, res: Response) => {
    const { adminId } = req.body;
    const id = req.params.id as string;
    const updated = await requestsService.assignRequest(id, adminId);
    ApiResponse.success(res, updated, "Request assigned successfully");
  });

  /**
   * POST /admin/requests/:id/deliver - Deliver a template for the request
   */
  deliverTemplate = asyncHandler(async (req: Request, res: Response) => {
    const { templateId } = req.body;
    const id = req.params.id as string;
    const updated = await requestsService.deliverTemplate(id, templateId);
    ApiResponse.success(res, updated, "Template delivered successfully");
  });
}

export default new RequestsController();
