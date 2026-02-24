"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  CreditCard,
  Check,
  Zap,
  ExternalLink,
  Loader2,
  Receipt,
  ArrowUpRight,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores";
import { api, apiCall } from "@/lib/api";
import type { SubscriptionStatus } from "@/types";

interface SubscriptionData {
  planType: string;
  subscription: {
    id: string;
    status: SubscriptionStatus;
    currentPeriodStart: string | null;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
    stripePriceId: string | null;
    payments: {
      id: string;
      amount: number;
      currency: string;
      status: string;
      createdAt: string;
      receiptUrl: string | null;
    }[];
  } | null;
  hasStripeCustomer: boolean;
}

interface Invoice {
  id: string;
  number: string | null;
  status: string | null;
  amount: number;
  currency: string;
  periodStart: string | null;
  periodEnd: string | null;
  invoiceUrl: string | null;
  invoicePdf: string | null;
  createdAt: string;
}

const PLAN_DETAILS = {
  BASIC: {
    name: "Basic",
    price: "Free",
    color: "bg-zinc-100 text-zinc-700",
    cardLimit: 1,
    features: [
      "1 Digital Card",
      "Basic templates",
      "QR code generation",
      "Portfolio page",
    ],
  },
  PRO: {
    name: "Pro",
    price: "₹499/mo",
    color: "bg-violet-100 text-violet-700",
    cardLimit: 5,
    features: [
      "Up to 5 Digital Cards",
      "All templates (Basic + Pro)",
      "Advanced analytics",
      "Priority support",
      "Custom branding",
    ],
  },
  CUSTOM: {
    name: "Custom",
    price: "Custom",
    color: "bg-amber-100 text-amber-700",
    cardLimit: 100,
    features: [
      "Unlimited Digital Cards",
      "Custom template design",
      "Dedicated support",
      "API access",
    ],
  },
};

const STATUS_BADGES: Record<
  string,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
  }
> = {
  ACTIVE: { label: "Active", variant: "default" },
  PAUSED: { label: "Paused", variant: "secondary" },
  CANCELLED: { label: "Cancelled", variant: "destructive" },
  PAST_DUE: { label: "Past Due", variant: "destructive" },
};

export default function BillingPage() {
  const searchParams = useSearchParams();
  const { user, refreshUser } = useAuthStore();
  const [showUpgradeModal, setShowUpgradeModal] = useState(
    () => searchParams.get("upgrade") === "pro",
  );

  // Check for success/cancel from checkout
  useEffect(() => {
    if (searchParams.get("success") === "true") {
      toast.success("Payment successful! Your plan has been upgraded.");
      refreshUser();
    }
    if (searchParams.get("cancelled") === "true") {
      toast.info("Checkout cancelled. No charges were made.");
    }
  }, [searchParams, refreshUser]);

  // Fetch subscription data
  const { data: subscriptionData, isLoading: subLoading } =
    useQuery<SubscriptionData>({
      queryKey: ["billing", "subscription"],
      queryFn: () => apiCall(api.get("/billing/subscription")),
    });

  // Fetch invoices
  const { data: invoices = [], isLoading: invoicesLoading } = useQuery<
    Invoice[]
  >({
    queryKey: ["billing", "invoices"],
    queryFn: () => apiCall(api.get("/billing/invoices")),
  });

  // Checkout mutation
  const checkoutMutation = useMutation({
    mutationFn: (priceId: string) =>
      apiCall<{ sessionId: string; url: string }>(
        api.post("/billing/checkout", { priceId }),
      ),
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create checkout session");
    },
  });

  // Portal mutation
  const portalMutation = useMutation({
    mutationFn: () => apiCall<{ url: string }>(api.post("/billing/portal")),
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to open billing portal");
    },
  });

  const currentPlan = user?.planType || "BASIC";
  const planDetails = PLAN_DETAILS[currentPlan as keyof typeof PLAN_DETAILS];
  const subscription = subscriptionData?.subscription;
  const statusInfo = subscription?.status
    ? STATUS_BADGES[subscription.status]
    : null;

  const handleUpgrade = () => {
    const proPriceId = process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID;
    if (!proPriceId) {
      toast.error("Stripe is not configured. Please contact support.");
      return;
    }
    checkoutMutation.mutate(proPriceId);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
          Billing & Subscription
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 mt-2">
          Manage your plan, payment method, and invoices
        </p>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Current Plan
              </CardTitle>
              <CardDescription>
                Your current subscription details
              </CardDescription>
            </div>
            {statusInfo && (
              <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {subLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-8 w-40" />
              <Skeleton className="h-4 w-64" />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Badge className={cn("text-base px-3 py-1", planDetails.color)}>
                  {planDetails.name}
                </Badge>
                <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                  {planDetails.price}
                </span>
              </div>

              {/* Plan Features */}
              <div className="grid gap-2 sm:grid-cols-2">
                {planDetails.features.map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-2 text-sm"
                  >
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-zinc-600 dark:text-zinc-400">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>

              {/* Subscription period */}
              {subscription?.currentPeriodEnd && (
                <div className="flex items-center gap-2 text-sm text-zinc-500">
                  <AlertCircle className="h-4 w-4" />
                  {subscription.cancelAtPeriodEnd ? (
                    <span>
                      Cancels on{" "}
                      {new Date(
                        subscription.currentPeriodEnd,
                      ).toLocaleDateString()}
                    </span>
                  ) : (
                    <span>
                      Renews on{" "}
                      {new Date(
                        subscription.currentPeriodEnd,
                      ).toLocaleDateString()}
                    </span>
                  )}
                </div>
              )}

              <Separator />

              <div className="flex flex-wrap gap-3">
                {currentPlan === "BASIC" ? (
                  <Button
                    onClick={() => setShowUpgradeModal(true)}
                    className="bg-violet-600 hover:bg-violet-700"
                  >
                    <Zap className="h-4 w-4 mr-2" />
                    Upgrade to Pro
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => portalMutation.mutate()}
                    disabled={portalMutation.isPending}
                  >
                    {portalMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <ExternalLink className="h-4 w-4 mr-2" />
                    )}
                    Manage Subscription
                  </Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Payment History
          </CardTitle>
          <CardDescription>Your recent transactions</CardDescription>
        </CardHeader>
        <CardContent>
          {invoicesLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : invoices.length === 0 ? (
            <div className="text-center py-8 text-zinc-500">
              <Receipt className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p>No payment history yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {invoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between py-3 border-b border-zinc-100 dark:border-zinc-800 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "h-8 w-8 rounded-full flex items-center justify-center",
                        invoice.status === "paid"
                          ? "bg-green-100"
                          : "bg-zinc-100",
                      )}
                    >
                      {invoice.status === "paid" ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-zinc-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                        Invoice {invoice.number || invoice.id.slice(-8)}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {new Date(invoice.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">
                      {(invoice.amount / 100).toLocaleString("en-IN", {
                        style: "currency",
                        currency: invoice.currency.toUpperCase(),
                      })}
                    </span>
                    {invoice.invoiceUrl && (
                      <Button variant="ghost" size="sm" asChild>
                        <a
                          href={invoice.invoiceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upgrade Modal */}
      <Dialog open={showUpgradeModal} onOpenChange={setShowUpgradeModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-violet-600" />
              Upgrade to Pro
            </DialogTitle>
            <DialogDescription>
              Unlock all Pro features and take your digital presence to the next
              level.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="text-center">
              <span className="text-4xl font-bold">₹499</span>
              <span className="text-zinc-500">/month</span>
            </div>

            <ul className="space-y-2">
              {PLAN_DETAILS.PRO.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-500" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowUpgradeModal(false)}
            >
              Maybe Later
            </Button>
            <Button
              className="bg-violet-600 hover:bg-violet-700"
              disabled={checkoutMutation.isPending}
              onClick={handleUpgrade}
            >
              {checkoutMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Zap className="h-4 w-4 mr-2" />
              )}
              Proceed to Checkout
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
