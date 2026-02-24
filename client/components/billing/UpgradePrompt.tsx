"use client";

import { useRouter } from "next/navigation";
import { Zap, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface UpgradePromptProps {
  title?: string;
  description?: string;
  feature?: string;
  variant?: "card" | "inline" | "banner";
}

export function UpgradePrompt({
  title = "Upgrade to Pro",
  description = "This feature requires a Pro plan. Upgrade to unlock all premium features.",
  feature,
  variant = "card",
}: UpgradePromptProps) {
  const router = useRouter();

  const handleUpgrade = () => {
    const params = new URLSearchParams({ upgrade: "pro" });
    if (feature) params.set("reason", feature);
    router.push(`/dashboard/billing?${params.toString()}`);
  };

  if (variant === "inline") {
    return (
      <div className="flex items-center gap-2 text-sm text-violet-600">
        <Lock className="h-4 w-4" />
        <span>{title}</span>
        <Button
          variant="link"
          size="sm"
          className="text-violet-600 p-0 h-auto"
          onClick={handleUpgrade}
        >
          Upgrade now
        </Button>
      </div>
    );
  }

  if (variant === "banner") {
    return (
      <div className="flex items-center justify-between rounded-lg border border-violet-200 bg-violet-50 dark:bg-violet-950/20 dark:border-violet-800 p-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-violet-100 dark:bg-violet-900 flex items-center justify-center">
            <Zap className="h-5 w-5 text-violet-600" />
          </div>
          <div>
            <p className="font-medium text-zinc-900 dark:text-zinc-50">
              {title}
            </p>
            <p className="text-sm text-zinc-500">{description}</p>
          </div>
        </div>
        <Button
          size="sm"
          className="bg-violet-600 hover:bg-violet-700"
          onClick={handleUpgrade}
        >
          Upgrade
        </Button>
      </div>
    );
  }

  // Default: card variant
  return (
    <Card className="border-violet-200 dark:border-violet-800">
      <CardHeader className="text-center">
        <div className="mx-auto h-12 w-12 rounded-full bg-violet-100 dark:bg-violet-900 flex items-center justify-center mb-2">
          <Zap className="h-6 w-6 text-violet-600" />
        </div>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="text-center">
        <Button
          className="bg-violet-600 hover:bg-violet-700"
          onClick={handleUpgrade}
        >
          <Zap className="h-4 w-4 mr-2" />
          Upgrade to Pro
        </Button>
      </CardContent>
    </Card>
  );
}
