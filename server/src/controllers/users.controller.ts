import { Request, Response } from "express";
import usersService from "../services/users.service";
import { asyncHandler, ApiResponse } from "../utils";
import { AuthenticatedRequest } from "../middleware/auth";

/** Extract userId from authenticated request */
function getUserId(req: Request): string {
  return (req as AuthenticatedRequest).user!.userId;
}

class UsersController {
  /**
   * PUT /api/v1/users/me
   * Update the current user's profile (name, avatarUrl)
   */
  updateProfile = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const user = await usersService.updateProfile(userId, req.body);
    ApiResponse.success(res, user, "Profile updated successfully");
  });

  /**
   * POST /api/v1/users/me/export
   * Export all user data as JSON download
   */
  exportData = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const format = (req.query.format as string) || "json";

    if (format === "vcard") {
      const vcard = await usersService.exportVCard(userId);
      res.setHeader("Content-Type", "text/vcard; charset=utf-8");
      res.setHeader("Content-Disposition", "attachment; filename=contact.vcf");
      return res.send(vcard);
    }

    const data = await usersService.exportData(userId);
    res.setHeader("Content-Type", "application/json");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=lumitab-export-${new Date().toISOString().slice(0, 10)}.json`,
    );
    return res.json(data);
  });

  /**
   * DELETE /api/v1/users/me
   * Soft-delete the account (requires password confirmation)
   */
  deleteAccount = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const { password } = req.body;
    await usersService.deleteAccount(userId, password);
    ApiResponse.success(res, null, "Account deleted successfully");
  });
}

export default new UsersController();
