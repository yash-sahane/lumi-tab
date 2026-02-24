"use client";

import { useRouter } from "next/navigation";
import { Check, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores";

const plans = [
  {
    name: "Basic",
    price: "Free",
    priceDetail: "forever",
    description: "Perfect for getting started with your digital presence.",
    planType: "BASIC" as const,
    features: [
      { text: "1 Digital Card", included: true },
      { text: "Basic templates", included: true },
      { text: "QR code generation", included: true },
      { text: "Portfolio page", included: true },
      { text: "Basic analytics", included: true },
      { text: "Pro templates", included: false },
      { text: "Up to 5 cards", included: false },
      { text: "Priority support", included: false },
      { text: "Custom branding", included: false },
    ],
    cta: "Get Started",
    popular: false,
  },
  {
    name: "Pro",
    price: "₹499",
    priceDetail: "/month",
    description: "For professionals who want to make a lasting impression.",
    planType: "PRO" as const,
    features: [
      { text: "Up to 5 Digital Cards", included: true },
      { text: "All templates (Basic + Pro)", included: true },
      { text: "QR code generation", included: true },
      { text: "Portfolio page", included: true },
      { text: "Advanced analytics", included: true },
      { text: "Pro templates", included: true },
      { text: "Priority support", included: true },
      { text: "Custom branding", included: true },
      { text: "vCard download", included: true },
    ],
    cta: "Upgrade to Pro",
    popular: true,
  },
  {
    name: "Custom",
    price: "Custom",
    priceDetail: "contact us",
    description: "For teams and enterprises needing custom solutions.",
    planType: "CUSTOM" as const,
    features: [
      { text: "Unlimited Digital Cards", included: true },
      { text: "All templates + custom design", included: true },
      { text: "QR code generation", included: true },
      { text: "Portfolio page", included: true },
      { text: "Full analytics suite", included: true },
      { text: "All Pro features", included: true },
      { text: "Dedicated support", included: true },
      { text: "Custom template design", included: true },
      { text: "API access", included: true },
    ],
    cta: "Contact Sales",
    popular: false,
  },
];

export default function PricingPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  const handlePlanAction = (planType: string) => {
    if (planType === "BASIC") {
      if (isAuthenticated) {
        router.push("/dashboard");
      } else {
        router.push("/signup");
      }
    } else if (planType === "PRO") {
      if (isAuthenticated) {
        router.push("/dashboard/billing?upgrade=pro");
      } else {
        router.push("/signup?plan=pro");
      }
    } else {
      // Custom — contact sales
      window.open(
        "mailto:sales@lumitab.in?subject=Custom Plan Inquiry",
        "_self",
      );
    }
  };

  return (
    <div className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <Badge className="mb-4" variant="secondary">
            Pricing
          </Badge>
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-4">
            Simple, transparent pricing
          </h1>
          <p className="text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
            Choose the plan that fits your needs. Start free, upgrade when
            you&apos;re ready.
          </p>
        </div>

        {/* Plans Grid */}
        <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
          {plans.map((plan) => {
            const isCurrentPlan =
              isAuthenticated && user?.planType === plan.planType;

            return (
              <Card
                key={plan.name}
                className={cn(
                  "relative flex flex-col",
                  plan.popular &&
                    "border-violet-500 border-2 shadow-xl scale-105",
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-violet-600 text-white px-4 py-1">
                      <Zap className="h-3 w-3 mr-1" />
                      Most Popular
                    </Badge>
                  </div>
                )}

                <CardHeader className="text-center pt-8">
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription className="mt-2">
                    {plan.description}
                  </CardDescription>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
                      {plan.price}
                    </span>
                    <span className="text-zinc-500 ml-1">
                      {plan.priceDetail}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="flex-1">
                  <ul className="space-y-3">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-3">
                        {feature.included ? (
                          <Check className="h-4 w-4 text-green-500 shrink-0" />
                        ) : (
                          <X className="h-4 w-4 text-zinc-300 shrink-0" />
                        )}
                        <span
                          className={cn(
                            "text-sm",
                            feature.included
                              ? "text-zinc-700 dark:text-zinc-300"
                              : "text-zinc-400",
                          )}
                        >
                          {feature.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter className="pt-4">
                  <Button
                    className={cn(
                      "w-full",
                      plan.popular &&
                        "bg-violet-600 hover:bg-violet-700 text-white",
                    )}
                    variant={plan.popular ? "default" : "outline"}
                    disabled={isCurrentPlan}
                    onClick={() => handlePlanAction(plan.planType)}
                  >
                    {isCurrentPlan ? "Current Plan" : plan.cta}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-zinc-900 dark:text-zinc-50 mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 mb-2">
                Can I change plans later?
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400">
                Yes! You can upgrade or downgrade your plan at any time from
                your billing settings. Changes take effect immediately.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 mb-2">
                What happens to my cards if I downgrade?
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400">
                Your existing cards remain active. However, you won&apos;t be
                able to create new cards beyond your plan&apos;s limit or use
                Pro-only templates.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 mb-2">
                Do you offer refunds?
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400">
                We offer a 7-day money-back guarantee on all paid plans. Contact
                our support team to request a refund.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
