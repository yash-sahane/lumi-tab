import { Router, raw } from "express";
import { authenticate } from "../middleware";
import {
  createCheckout,
  createPortal,
  getSubscription,
  getInvoices,
  handleWebhook,
} from "../controllers/billing.controller";

const router = Router();

// Webhook endpoint - must use raw body parser (NOT json)
// This must be registered BEFORE any json body parser
router.post("/webhook", raw({ type: "application/json" }), handleWebhook);

// All other routes require authentication
router.use(authenticate);

// Create checkout session
router.post("/checkout", createCheckout);

// Create customer portal session
router.post("/portal", createPortal);

// Get current subscription
router.get("/subscription", getSubscription);

// Get invoice history
router.get("/invoices", getInvoices);

export default router;
