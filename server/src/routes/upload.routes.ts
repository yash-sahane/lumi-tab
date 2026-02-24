import { Router } from "express";
import multer from "multer";
import uploadController from "../controllers/upload.controller";
import { authenticate } from "../middleware";

// Multer config: store in memory buffer for Cloudinary upload
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB max (actual plan limit checked in controller)
    files: 10, // max 10 files per request
  },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/svg+xml",
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          `Invalid file type: ${file.mimetype}. Allowed: JPEG, PNG, WebP, GIF, SVG`,
        ),
      );
    }
  },
});

const router = Router();

// All upload routes require authentication
router.use(authenticate);

// Upload single image
router.post("/image", upload.single("image"), uploadController.uploadImage);

// Upload multiple images
router.post(
  "/images",
  upload.array("images", 10),
  uploadController.uploadMultipleImages,
);

// Delete an image
router.delete("/image", uploadController.deleteImage);

// Get upload limits for current plan
router.get("/limits", uploadController.getUploadLimits);

export default router;
