import Stripe from "stripe";
import { env } from "../config/env";
import { prisma } from "../config/database";
import { logger } from "../utils";
import type { PlanType } from "@prisma/client";

// Initialize Stripe
const stripe = new Stripe(env.stripe.secretKey, {
  apiVersion: "2026-01-28.clover",
});

// Plan configuration
const PLAN_CONFIG: Record<
  string,
  { name: string; planType: PlanType; cardLimit: number }
> = {
  [env.stripe.basicPriceId]: {
    name: "Basic",
    planType: "BASIC",
    cardLimit: 1,
  },
  [env.stripe.proPriceId]: {
    name: "Pro",
    planType: "PRO",
    cardLimit: 5,
  },
};

class BillingService {
  /**
   * Get or create a Stripe customer for a user
   */
  private async getOrCreateStripeCustomer(userId: string): Promise<string> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        stripeCustomerId: true,
      },
    });

    if (!user) throw new Error("User not found");

    if (user.stripeCustomerId) {
      return user.stripeCustomerId;
    }

    // Create customer in Stripe
    const customer = await stripe.customers.create({
      email: user.email,
      name: user.name || undefined,
      metadata: {
        userId: user.id,
      },
    });

    // Save customer ID
    await prisma.user.update({
      where: { id: userId },
      data: { stripeCustomerId: customer.id },
    });

    return customer.id;
  }

  /**
   * Create a Stripe checkout session for upgrading to Pro
   */
  async createCheckoutSession(
    userId: string,
    priceId: string,
    successUrl: string,
    cancelUrl: string,
  ) {
    const customerId = await this.getOrCreateStripeCustomer(userId);

    // Check if user already has an active subscription
    const existingSub = await prisma.subscription.findUnique({
      where: { userId },
    });

    if (existingSub && existingSub.status === "ACTIVE") {
      throw new Error(
        "You already have an active subscription. Manage it from the billing portal.",
      );
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        userId,
      },
      subscription_data: {
        metadata: {
          userId,
        },
      },
      allow_promotion_codes: true,
    });

    return {
      sessionId: session.id,
      url: session.url,
    };
  }

  /**
   * Create a Stripe customer portal session for managing subscription
   */
  async createPortalSession(userId: string, returnUrl: string) {
    const customerId = await this.getOrCreateStripeCustomer(userId);

    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });

    return {
      url: session.url,
    };
  }

  /**
   * Get the current subscription for a user
   */
  async getSubscription(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        planType: true,
        stripeCustomerId: true,
        subscription: {
          include: {
            payments: {
              orderBy: { createdAt: "desc" },
              take: 5,
            },
          },
        },
      },
    });

    if (!user) throw new Error("User not found");

    return {
      planType: user.planType,
      subscription: user.subscription,
      hasStripeCustomer: !!user.stripeCustomerId,
    };
  }

  /**
   * Get invoice/payment history
   */
  async getInvoices(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { stripeCustomerId: true },
    });

    if (!user?.stripeCustomerId) {
      return [];
    }

    try {
      const invoices = await stripe.invoices.list({
        customer: user.stripeCustomerId,
        limit: 20,
      });

      return invoices.data.map((invoice) => ({
        id: invoice.id,
        number: invoice.number,
        status: invoice.status,
        amount: invoice.amount_due,
        currency: invoice.currency,
        periodStart: invoice.period_start
          ? new Date(invoice.period_start * 1000).toISOString()
          : null,
        periodEnd: invoice.period_end
          ? new Date(invoice.period_end * 1000).toISOString()
          : null,
        invoiceUrl: invoice.hosted_invoice_url,
        invoicePdf: invoice.invoice_pdf,
        createdAt: new Date(invoice.created * 1000).toISOString(),
      }));
    } catch (error) {
      logger.error("Failed to fetch invoices from Stripe:", error);
      return [];
    }
  }

  // ==================== HELPERS ====================

  /**
   * Extract subscription ID from invoice (Stripe v20+ nests it)
   */
  private getSubscriptionIdFromInvoice(invoice: Stripe.Invoice): string | null {
    const subDetails = invoice.parent?.subscription_details;
    if (!subDetails) return null;
    const sub = subDetails.subscription;
    if (typeof sub === "string") return sub;
    if (sub && typeof sub === "object" && "id" in sub) return sub.id;
    return null;
  }

  // ==================== WEBHOOK HANDLERS ====================

  /**
   * Verify and construct a Stripe webhook event
   */
  constructWebhookEvent(payload: Buffer, signature: string) {
    return stripe.webhooks.constructEvent(
      payload,
      signature,
      env.stripe.webhookSecret,
    );
  }

  /**
   * Handle checkout.session.completed
   */
  async handleCheckoutCompleted(session: Stripe.Checkout.Session) {
    const userId = session.metadata?.userId;
    if (!userId) {
      logger.error("No userId in checkout session metadata");
      return;
    }

    const subscriptionId = session.subscription as string;
    if (!subscriptionId) {
      logger.error("No subscription in checkout session");
      return;
    }

    // Fetch the subscription from Stripe
    const stripeSubscription =
      await stripe.subscriptions.retrieve(subscriptionId);
    const priceId = stripeSubscription.items.data[0]?.price.id;
    const planConfig = priceId ? PLAN_CONFIG[priceId] : null;
    const planType: PlanType = planConfig?.planType || "PRO";

    // Upsert subscription in DB
    await prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        stripeSubscriptionId: subscriptionId,
        stripePriceId: priceId,
        status: "ACTIVE",
        currentPeriodStart: new Date(
          stripeSubscription.items.data[0]?.current_period_start
            ? stripeSubscription.items.data[0].current_period_start * 1000
            : Date.now(),
        ),
        currentPeriodEnd: new Date(
          stripeSubscription.items.data[0]?.current_period_end
            ? stripeSubscription.items.data[0].current_period_end * 1000
            : Date.now(),
        ),
      },
      update: {
        stripeSubscriptionId: subscriptionId,
        stripePriceId: priceId,
        status: "ACTIVE",
        currentPeriodStart: new Date(
          stripeSubscription.items.data[0]?.current_period_start
            ? stripeSubscription.items.data[0].current_period_start * 1000
            : Date.now(),
        ),
        currentPeriodEnd: new Date(
          stripeSubscription.items.data[0]?.current_period_end
            ? stripeSubscription.items.data[0].current_period_end * 1000
            : Date.now(),
        ),
        failedPaymentAttempts: 0,
      },
    });

    // Update user plan
    await prisma.user.update({
      where: { id: userId },
      data: { planType },
    });

    logger.info(
      `Checkout completed for user ${userId}: upgraded to ${planType}`,
    );
  }

  /**
   * Handle invoice.paid
   */
  async handleInvoicePaid(invoice: Stripe.Invoice) {
    const subscriptionId = this.getSubscriptionIdFromInvoice(invoice);
    if (!subscriptionId) return;

    const subscription = await prisma.subscription.findUnique({
      where: { stripeSubscriptionId: subscriptionId },
    });

    if (!subscription) {
      logger.warn(
        `No subscription found for Stripe subscription ${subscriptionId}`,
      );
      return;
    }

    // Idempotency: skip if payment for this invoice already recorded
    const existingPayment = await prisma.payment.findFirst({
      where: {
        subscriptionId: subscription.id,
        stripePaymentIntentId: invoice.id,
        status: "succeeded",
      },
    });
    if (existingPayment) {
      logger.info(`Invoice ${invoice.id} already processed, skipping`);
      return;
    }

    // Record payment (use invoice.id as the unique reference)
    await prisma.payment.create({
      data: {
        subscriptionId: subscription.id,
        stripePaymentIntentId: invoice.id,
        amount: invoice.amount_paid,
        currency: invoice.currency.toUpperCase(),
        status: "succeeded",
        receiptUrl: invoice.hosted_invoice_url,
      },
    });

    // Reset failed payment attempts
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        failedPaymentAttempts: 0,
        status: "ACTIVE",
      },
    });

    logger.info(
      `Invoice paid for subscription ${subscription.id}: ${invoice.amount_paid} ${invoice.currency}`,
    );
  }

  /**
   * Handle invoice.payment_failed
   */
  async handlePaymentFailed(invoice: Stripe.Invoice) {
    const subscriptionId = this.getSubscriptionIdFromInvoice(invoice);
    if (!subscriptionId) return;

    const subscription = await prisma.subscription.findUnique({
      where: { stripeSubscriptionId: subscriptionId },
    });

    if (!subscription) return;

    // Idempotency: skip if this failed payment was already recorded
    const existingPayment = await prisma.payment.findFirst({
      where: {
        subscriptionId: subscription.id,
        stripePaymentIntentId: invoice.id,
        status: "failed",
      },
    });
    if (existingPayment) {
      logger.info(`Failed invoice ${invoice.id} already processed, skipping`);
      return;
    }

    const newAttempts = subscription.failedPaymentAttempts + 1;

    // Record failed payment (use invoice.id as the unique reference)
    await prisma.payment.create({
      data: {
        subscriptionId: subscription.id,
        stripePaymentIntentId: invoice.id,
        amount: invoice.amount_due,
        currency: invoice.currency.toUpperCase(),
        status: "failed",
      },
    });

    // Pause subscription after 2 failures
    if (newAttempts >= 2) {
      await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          failedPaymentAttempts: newAttempts,
          status: "PAUSED",
        },
      });

      // Downgrade user to BASIC plan
      await prisma.user.update({
        where: { id: subscription.userId },
        data: { planType: "BASIC" },
      });

      logger.warn(
        `Subscription ${subscription.id} paused after ${newAttempts} failed payments. User downgraded to BASIC.`,
      );
    } else {
      await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          failedPaymentAttempts: newAttempts,
          status: "PAST_DUE",
        },
      });

      logger.warn(
        `Payment failed for subscription ${subscription.id}: attempt ${newAttempts}`,
      );
    }
  }

  /**
   * Handle customer.subscription.updated
   */
  async handleSubscriptionUpdated(stripeSubscription: Stripe.Subscription) {
    const subscription = await prisma.subscription.findUnique({
      where: { stripeSubscriptionId: stripeSubscription.id },
    });

    if (!subscription) return;

    const priceId = stripeSubscription.items.data[0]?.price.id;
    const planConfig = priceId ? PLAN_CONFIG[priceId] : null;

    // Map Stripe status to our status
    let status: "ACTIVE" | "PAUSED" | "CANCELLED" | "PAST_DUE" = "ACTIVE";
    switch (stripeSubscription.status) {
      case "active":
        status = "ACTIVE";
        break;
      case "past_due":
        status = "PAST_DUE";
        break;
      case "canceled":
      case "unpaid":
        status = "CANCELLED";
        break;
      case "paused":
        status = "PAUSED";
        break;
      default:
        status = "ACTIVE";
    }

    await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        stripePriceId: priceId,
        status,
        cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
        currentPeriodStart: new Date(
          stripeSubscription.items.data[0]?.current_period_start
            ? stripeSubscription.items.data[0].current_period_start * 1000
            : Date.now(),
        ),
        currentPeriodEnd: new Date(
          stripeSubscription.items.data[0]?.current_period_end
            ? stripeSubscription.items.data[0].current_period_end * 1000
            : Date.now(),
        ),
      },
    });

    // Update plan type if changed
    if (planConfig) {
      await prisma.user.update({
        where: { id: subscription.userId },
        data: { planType: planConfig.planType },
      });
    }

    logger.info(`Subscription ${subscription.id} updated: status=${status}`);
  }

  /**
   * Handle customer.subscription.deleted
   */
  async handleSubscriptionDeleted(stripeSubscription: Stripe.Subscription) {
    const subscription = await prisma.subscription.findUnique({
      where: { stripeSubscriptionId: stripeSubscription.id },
    });

    if (!subscription) return;

    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: "CANCELLED" },
    });

    // Downgrade user to BASIC
    await prisma.user.update({
      where: { id: subscription.userId },
      data: { planType: "BASIC" },
    });

    logger.info(
      `Subscription ${subscription.id} deleted. User ${subscription.userId} downgraded to BASIC.`,
    );
  }
}

export default new BillingService();
