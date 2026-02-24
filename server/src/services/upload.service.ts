import { cloudinary } from "../config";
import { prisma } from "../config/database";
import { logger } from "../utils";
import type { PlanType } from "@prisma/client";
import type { UploadApiResponse } from "cloudinary";

// ==================== PLAN-BASED LIMITS ====================

const UPLOAD_LIMITS: Record<
  PlanType,
  { maxFileSize: number; maxImagesPerCard: number }
> = {
  BASIC: { maxFileSize: 2 * 1024 * 1024, maxImagesPerCard: 5 }, // 2MB, 5 images
  PRO: { maxFileSize: 10 * 1024 * 1024, maxImagesPerCard: 20 }, // 10MB, 20 images
  CUSTOM: { maxFileSize: 20 * 1024 * 1024, maxImagesPerCard: 1000 }, // 20MB, unlimited
};

const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
];

// ==================== UPLOAD SERVICE ====================

class UploadService {
  /**
   * Get upload limits for a user's plan
   */
  getLimitsForPlan(planType: PlanType) {
    return UPLOAD_LIMITS[planType];
  }

  /**
   * Validate a file before upload
   */
  validateFile(
    file: Express.Multer.File,
    planType: PlanType,
  ): { valid: boolean; error?: string } {
    const limits = UPLOAD_LIMITS[planType];

    if (!ALLOWED_FILE_TYPES.includes(file.mimetype)) {
      return {
        valid: false,
        error: `Invalid file type: ${file.mimetype}. Allowed: JPEG, PNG, WebP, GIF, SVG`,
      };
    }

    if (file.size > limits.maxFileSize) {
      const maxMB = limits.maxFileSize / (1024 * 1024);
      return {
        valid: false,
        error: `File too large: ${(file.size / (1024 * 1024)).toFixed(1)}MB. Max for ${planType} plan: ${maxMB}MB`,
      };
    }

    return { valid: true };
  }

  /**
   * Check if user has reached image limit for a specific card
   */
  async checkCardImageLimit(
    userId: string,
    cardId: string,
    planType: PlanType,
  ): Promise<{ allowed: boolean; current: number; max: number }> {
    const limits = UPLOAD_LIMITS[planType];

    // Count existing images in the card's profileData
    const card = await prisma.card.findFirst({
      where: { id: cardId, userId },
      select: { profileData: true },
    });

    if (!card) {
      return { allowed: false, current: 0, max: limits.maxImagesPerCard };
    }

    const profileData = card.profileData as Record<string, unknown>;
    const portfolioItems = (profileData?.portfolioItems || []) as Array<{
      image?: string;
    }>;
    const currentImages = portfolioItems.filter((item) => item.image).length;
    // Count profileImage as well
    const profileImageCount = profileData?.profileImage ? 1 : 0;
    const total = currentImages + profileImageCount;

    return {
      allowed: total < limits.maxImagesPerCard,
      current: total,
      max: limits.maxImagesPerCard,
    };
  }

  /**
   * Upload a single image to Cloudinary
   */
  async uploadImage(
    file: Express.Multer.File,
    options: {
      folder?: string;
      userId: string;
      type: "profile" | "portfolio" | "attachment";
      transformation?: Record<string, unknown>;
    },
  ): Promise<{
    publicId: string;
    url: string;
    secureUrl: string;
    width: number;
    height: number;
    format: string;
    bytes: number;
  }> {
    const folder =
      options.folder || `lumitab/${options.userId}/${options.type}`;

    // Build transformation based on type
    const transformations: Record<string, unknown>[] = [];

    if (options.type === "profile") {
      transformations.push({
        width: 500,
        height: 500,
        crop: "fill",
        gravity: "face",
        quality: "auto:good",
        fetch_format: "auto",
      });
    } else if (options.type === "portfolio") {
      transformations.push({
        width: 1200,
        height: 800,
        crop: "limit",
        quality: "auto:good",
        fetch_format: "auto",
      });
    } else {
      transformations.push({
        width: 2000,
        height: 2000,
        crop: "limit",
        quality: "auto:good",
        fetch_format: "auto",
      });
    }

    // Apply additional transformation overrides
    if (options.transformation) {
      transformations.push(options.transformation);
    }

    const result: UploadApiResponse = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "image",
          transformation: transformations,
          allowed_formats: ["jpg", "jpeg", "png", "webp", "gif", "svg"],
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result!);
        },
      );

      uploadStream.end(file.buffer);
    });

    logger.info(`Image uploaded: ${result.public_id} (${result.bytes} bytes)`);

    return {
      publicId: result.public_id,
      url: result.url,
      secureUrl: result.secure_url,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
    };
  }

  /**
   * Upload multiple images to Cloudinary
   */
  async uploadMultipleImages(
    files: Express.Multer.File[],
    options: {
      userId: string;
      type: "portfolio" | "attachment";
      folder?: string;
    },
  ) {
    const results = await Promise.all(
      files.map((file) =>
        this.uploadImage(file, {
          userId: options.userId,
          type: options.type,
          folder: options.folder,
        }),
      ),
    );

    return results;
  }

  /**
   * Delete an image from Cloudinary
   */
  async deleteImage(publicId: string, userId: string): Promise<boolean> {
    // Security: verify the publicId belongs to the user's folder
    if (!publicId.startsWith(`lumitab/${userId}/`)) {
      logger.warn(
        `User ${userId} tried to delete image not in their folder: ${publicId}`,
      );
      throw new Error("You can only delete your own images");
    }

    try {
      const result = await cloudinary.uploader.destroy(publicId);
      logger.info(`Image deleted: ${publicId}, result: ${result.result}`);
      return result.result === "ok";
    } catch (error) {
      logger.error(`Failed to delete image ${publicId}:`, error);
      throw new Error("Failed to delete image");
    }
  }

  /**
   * Delete all images for a card from Cloudinary
   */
  async deleteCardImages(userId: string, cardId: string): Promise<void> {
    try {
      const prefix = `lumitab/${userId}/`;
      // Use the admin API to find and delete resources
      const result = await cloudinary.api.delete_resources_by_prefix(prefix, {
        resource_type: "image",
      });
      logger.info(
        `Deleted images for card ${cardId}: ${JSON.stringify(result)}`,
      );
    } catch (error) {
      logger.error(`Failed to delete card images for ${cardId}:`, error);
    }
  }

  /**
   * Cleanup orphaned uploads — images that are no longer referenced by any card
   */
  async cleanupOrphanedUploads(): Promise<{ deleted: number }> {
    let deleted = 0;

    try {
      // Get all Cloudinary resources in our folder
      let nextCursor: string | undefined;
      const allResources: string[] = [];

      do {
        const result = await cloudinary.api.resources({
          type: "upload",
          prefix: "lumitab/",
          max_results: 500,
          next_cursor: nextCursor,
        });

        for (const resource of result.resources) {
          allResources.push(resource.public_id);
        }
        nextCursor = result.next_cursor;
      } while (nextCursor);

      // Get all image URLs from cards
      const cards = await prisma.card.findMany({
        select: { profileData: true, userId: true },
      });

      const usedUrls = new Set<string>();
      for (const card of cards) {
        const pd = card.profileData as Record<string, unknown>;
        if (pd?.profileImage) {
          // Extract public ID from URL
          const pid = this.extractPublicId(pd.profileImage as string);
          if (pid) usedUrls.add(pid);
        }
        const items = (pd?.portfolioItems || []) as Array<{ image?: string }>;
        for (const item of items) {
          if (item.image) {
            const pid = this.extractPublicId(item.image);
            if (pid) usedUrls.add(pid);
          }
        }
      }

      // Also check user avatars
      const users = await prisma.user.findMany({
        where: { avatarUrl: { not: null } },
        select: { avatarUrl: true },
      });
      for (const user of users) {
        if (user.avatarUrl) {
          const pid = this.extractPublicId(user.avatarUrl);
          if (pid) usedUrls.add(pid);
        }
      }

      // Find orphaned resources
      const orphaned = allResources.filter((r) => !usedUrls.has(r));

      if (orphaned.length > 0) {
        // Delete in batches of 100
        for (let i = 0; i < orphaned.length; i += 100) {
          const batch = orphaned.slice(i, i + 100);
          await cloudinary.api.delete_resources(batch);
          deleted += batch.length;
        }

        logger.info(`Cleanup: deleted ${deleted} orphaned uploads`);
      }
    } catch (error) {
      logger.error("Failed to cleanup orphaned uploads:", error);
    }

    return { deleted };
  }

  /**
   * Extract Cloudinary public_id from a full URL
   */
  private extractPublicId(url: string): string | null {
    try {
      // URL pattern: https://res.cloudinary.com/{cloud}/image/upload/v{version}/{public_id}.{ext}
      const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.\w+$/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  }
}

export default new UploadService();
