import { Response } from "express";
import { AuthenticatedRequest } from "../middleware";
import { ApiResponse, asyncHandler } from "../utils";
import uploadService from "../services/upload.service";
import { prisma } from "../config/database";
import type { PlanType } from "@prisma/client";

/**
 * POST /uploads/image
 * Upload a single image (profile photo, portfolio item, etc.)
 */
export const uploadImage = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const file = req.file;

    if (!file) {
      ApiResponse.badRequest(res, "No file provided");
      return;
    }

    // Get user's plan
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { planType: true },
    });

    if (!user) {
      ApiResponse.notFound(res, "User not found");
      return;
    }

    // Validate file
    const validation = uploadService.validateFile(file, user.planType);
    if (!validation.valid) {
      ApiResponse.badRequest(res, validation.error!);
      return;
    }

    // Check per-card image limit if cardId is provided
    const { cardId, type = "portfolio" } = req.body;
    if (cardId) {
      const limitCheck = await uploadService.checkCardImageLimit(
        userId,
        cardId,
        user.planType,
      );
      if (!limitCheck.allowed) {
        ApiResponse.forbidden(
          res,
          `Image limit reached: ${limitCheck.current}/${limitCheck.max} for your ${user.planType} plan`,
        );
        return;
      }
    }

    // Upload to Cloudinary
    const result = await uploadService.uploadImage(file, {
      userId,
      type: type as "profile" | "portfolio" | "attachment",
    });

    ApiResponse.success(res, result, "Image uploaded successfully", 201);
  },
);

/**
 * POST /uploads/images
 * Upload multiple images (portfolio items, attachments)
 */
export const uploadMultipleImages = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const files = req.files as Express.Multer.File[] | undefined;

    if (!files || files.length === 0) {
      ApiResponse.badRequest(res, "No files provided");
      return;
    }

    // Get user's plan
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { planType: true },
    });

    if (!user) {
      ApiResponse.notFound(res, "User not found");
      return;
    }

    // Validate all files
    for (const file of files) {
      const validation = uploadService.validateFile(file, user.planType);
      if (!validation.valid) {
        ApiResponse.badRequest(
          res,
          `${file.originalname}: ${validation.error}`,
        );
        return;
      }
    }

    // Check per-card image limit if cardId is provided
    const { cardId, type = "portfolio" } = req.body;
    if (cardId) {
      const limitCheck = await uploadService.checkCardImageLimit(
        userId,
        cardId,
        user.planType,
      );
      const remaining = limitCheck.max - limitCheck.current;
      if (files.length > remaining) {
        ApiResponse.forbidden(
          res,
          `Cannot upload ${files.length} images. ${remaining} remaining of ${limitCheck.max} allowed on your ${user.planType} plan`,
        );
        return;
      }
    }

    // Upload all files
    const results = await uploadService.uploadMultipleImages(files, {
      userId,
      type: type as "portfolio" | "attachment",
    });

    ApiResponse.success(
      res,
      results,
      `${results.length} image(s) uploaded successfully`,
      201,
    );
  },
);

/**
 * DELETE /uploads/:publicId
 * Delete an uploaded image
 */
export const deleteImage = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    // publicId can contain slashes (e.g. lumitab/userId/profile/abc123)
    // Express params won't capture slashes, so we use a wildcard route
    // The publicId is passed as a query param or in the body
    const publicId = (req.query.publicId as string) || req.body.publicId;

    if (!publicId) {
      ApiResponse.badRequest(res, "Public ID is required");
      return;
    }

    const deleted = await uploadService.deleteImage(publicId, userId);

    if (deleted) {
      ApiResponse.success(res, null, "Image deleted successfully");
    } else {
      ApiResponse.notFound(res, "Image not found or already deleted");
    }
  },
);

/**
 * GET /uploads/limits
 * Get upload limits for the current user's plan
 */
export const getUploadLimits = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { planType: true },
    });

    if (!user) {
      ApiResponse.notFound(res, "User not found");
      return;
    }

    const limits = uploadService.getLimitsForPlan(user.planType as PlanType);

    ApiResponse.success(res, {
      planType: user.planType,
      maxFileSize: limits.maxFileSize,
      maxFileSizeMB: limits.maxFileSize / (1024 * 1024),
      maxImagesPerCard: limits.maxImagesPerCard,
      allowedTypes: [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "image/svg+xml",
      ],
    });
  },
);

export default {
  uploadImage,
  uploadMultipleImages,
  deleteImage,
  getUploadLimits,
};
