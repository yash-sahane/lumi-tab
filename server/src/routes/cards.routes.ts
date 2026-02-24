import { Router } from "express";
import cardsController from "../controllers/cards.controller";
import { authenticate, validate, requirePlan } from "../middleware";
import { createCardSchema, updateCardSchema } from "../validations";

const router = Router();

// All card routes require authentication
router.use(authenticate);

// Card listing & stats
router.get("/", cardsController.getCards);
router.get("/stats", cardsController.getCardStats);
router.get("/check-slug/:slug", cardsController.checkSlug);

// Card CRUD
router.post("/", validate(createCardSchema), cardsController.createCard);
router.get("/:id", cardsController.getCardById);
router.put("/:id", validate(updateCardSchema), cardsController.updateCard);
router.delete("/:id", cardsController.deleteCard);

// Card actions
router.post("/:id/publish", cardsController.publishCard);
router.post("/:id/unpublish", cardsController.unpublishCard);
router.post("/:id/clone", requirePlan("PRO"), cardsController.cloneCard);
router.get("/:id/qr", cardsController.getQRCode);

export default router;
