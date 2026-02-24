import { Router } from "express";
import usersController from "../controllers/users.controller";
import { authenticate, validate } from "../middleware";
import { updateProfileSchema, deleteAccountSchema } from "../validations";

const router = Router();

// All user routes require authentication
router.use(authenticate);

// Profile
router.put("/me", validate(updateProfileSchema), usersController.updateProfile);

// Data export (query ?format=json|vcard)
router.post("/me/export", usersController.exportData);

// Account deletion
router.delete(
  "/me",
  validate(deleteAccountSchema),
  usersController.deleteAccount,
);

export default router;
