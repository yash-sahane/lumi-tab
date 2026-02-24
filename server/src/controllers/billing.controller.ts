import { Request, Response } from "express";
import { AuthenticatedRequest } from "../middleware";
import { ApiResponse, asyncHandler } from "../utils";
import billingService from "../services/billing.service";
import { env } from "../config/env";

/**
 * POST /billing/checkout
 * Create a Stripe checkout session
 */
export const createCheckout = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { priceId } = req.body;

    if (!priceId) {
      ApiResponse.badRequest(res, "Price ID is required");
      return;
    }

    // Validate price ID
    const validPriceIds = [env.stripe.basicPriceId, env.stripe.proPriceId];
    if (!validPriceIds.includes(priceId)) {
      ApiResponse.badRequest(res, "Invalid price ID");
      return;
    }

    const clientUrl = env.clientUrl;
    const result = await billingService.createCheckoutSession(
      userId,
      priceId,
      `${clientUrl}/dashboard/billing?session_id={CHECKOUT_SESSION_ID}&success=true`,
      `${clientUrl}/dashboard/billing?cancelled=true`,
    );

    ApiResponse.success(res, result, "Checkout session created");
  },
);

/**
 * POST /billing/portal
 * Create a Stripe customer portal session
 */
export const createPortal = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const clientUrl = env.clientUrl;

    const result = await billingService.createPortalSession(
      userId,
      `${clientUrl}/dashboard/billing`,
    );

    ApiResponse.success(res, result, "Portal session created");
  },
);

/**
 * GET /billing/subscription
 * Get the current subscription
 */
export const getSubscription = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const result = await billingService.getSubscription(userId);
    ApiResponse.success(res, result);
  },
);

/**
 * GET /billing/invoices
 * Get invoice history
 */
export const getInvoices = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const invoices = await billingService.getInvoices(userId);
    ApiResponse.success(res, invoices);
  },
);

/**
 * POST /billing/webhook
 * Handle Stripe webhooks
 */
export const handleWebhook = asyncHandler(
  async (req: Request, res: Response) => {
    const signature = req.headers["stripe-signature"] as string;

    if (!signature) {
      ApiResponse.badRequest(res, "Missing stripe-signature header");
      return;
    }

    let event;
    try {
      event = billingService.constructWebhookEvent(
        req.body as Buffer,
        signature,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      ApiResponse.badRequest(
        res,
        `Webhook signature verification failed: ${message}`,
      );
      return;
    }

    // Handle the event
    switch (event.type) {
      case "checkout.session.completed":
        await billingService.handleCheckoutCompleted(
          event.data.object as import("stripe").Stripe.Checkout.Session,
        );
        break;

      case "invoice.paid":
        await billingService.handleInvoicePaid(
          event.data.object as import("stripe").Stripe.Invoice,
        );
        break;

      case "invoice.payment_failed":
        await billingService.handlePaymentFailed(
          event.data.object as import("stripe").Stripe.Invoice,
        );
        break;

      case "customer.subscription.updated":
        await billingService.handleSubscriptionUpdated(
          event.data.object as import("stripe").Stripe.Subscription,
        );
        break;

      case "customer.subscription.deleted":
        await billingService.handleSubscriptionDeleted(
          event.data.object as import("stripe").Stripe.Subscription,
        );
        break;

      default:
        // Unhandled event type — just acknowledge
        break;
    }

    // Return 200 to acknowledge receipt
    res.status(200).json({ received: true });
  },
);
