"use client";

import { useRouter } from "next/navigation";
import { Zap, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMutation } from "@tanstack/react-query";
import { api, apiCall } from "@/lib/api";
import { toast } from "sonner";

const PRO_FEATURES = [
  "Up to 5 Digital Cards",
  "All templates (Basic + Pro)",
  "Advanced analytics",
  "Priority support",
  "Custom branding",
];

interface UpgradeDialogProps {
  open: boolean;
  onClose: () => void;
  reason?: string | null;
}

export function UpgradeDialog({ open, onClose, reason }: UpgradeDialogProps) {
  const router = useRouter();

  const checkoutMutation = useMutation({
    mutationFn: () =>
      apiCall<{ sessionId: string; url: string }>(
        api.post("/billing/checkout", {
          priceId: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID,
        }),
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

  const handleUpgrade = () => {
    checkoutMutation.mutate();
  };

  const handleViewPlans = () => {
    onClose();
    router.push("/dashboard/billing");
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-violet-600" />
            Upgrade to Pro
          </DialogTitle>
          <DialogDescription>
            {reason ||
              "Unlock all Pro features and take your digital presence to the next level."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="text-center">
            <span className="text-4xl font-bold">₹499</span>
            <span className="text-zinc-500">/month</span>
          </div>

          <ul className="space-y-2">
            {PRO_FEATURES.map((feature) => (
              <li key={feature} className="flex items-center gap-2 text-sm">
                <Check className="h-4 w-4 text-green-500" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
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

        <div className="text-center">
          <Button
            variant="link"
            size="sm"
            className="text-xs text-zinc-400"
            onClick={handleViewPlans}
          >
            View all plan details
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
