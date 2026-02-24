"use client";

import { PlanType } from "@/types";
import { Lock, Eye, Users } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { useAuthStore } from "@/stores/authStore";
import { cn } from "@/lib/utils";

interface Template {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  thumbnailUrl: string;
  planRequired: PlanType;
  isLocked: boolean;
  usageCount: number;
  isFeatured: boolean;
}

interface TemplateCardProps {
  template: Template;
  onPreview: () => void;
}

const PLAN_COLORS: Record<PlanType, string> = {
  BASIC: "bg-green-100 text-green-700 border-green-200",
  PRO: "bg-violet-100 text-violet-700 border-violet-200",
  CUSTOM: "bg-amber-100 text-amber-700 border-amber-200",
};

const PLAN_LABELS: Record<PlanType, string> = {
  BASIC: "Basic",
  PRO: "Pro",
  CUSTOM: "Custom",
};

export default function TemplateCard({
  template,
  onPreview,
}: TemplateCardProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  const handleUseTemplate = () => {
    if (!isAuthenticated) {
      router.push("/login?returnUrl=/templates");
      return;
    }

    if (template.isLocked) {
      // Redirect to pricing/upgrade page
      router.push("/dashboard/billing?upgrade=pro");
      return;
    }

    // Redirect to card creation with template
    router.push(`/cards/new?template=${template.slug}`);
  };

  return (
    <Card
      className={cn(
        "group relative overflow-hidden transition-all duration-300 hover:shadow-xl border-2",
        template.isFeatured && "border-violet-300",
        template.isLocked && "bg-slate-50",
      )}
    >
      {/* Featured Badge */}
      {template.isFeatured && (
        <div className="absolute top-4 right-4 z-10">
          <Badge className="bg-violet-600 text-white">Featured</Badge>
        </div>
      )}

      {/* Thumbnail */}
      <div className="relative h-64 overflow-hidden bg-slate-100">
        <Image
          src={template.thumbnailUrl}
          alt={template.name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          unoptimized
        />
        {template.isLocked && (
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center">
            <div className="bg-white/90 rounded-full p-4">
              <Lock className="h-8 w-8 text-slate-700" />
            </div>
          </div>
        )}

        {/* Preview Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <Button
            variant="secondary"
            size="sm"
            onClick={onPreview}
            className="gap-2"
          >
            <Eye className="h-4 w-4" />
            Preview
          </Button>
        </div>
      </div>

      <CardContent className="pt-6 pb-4">
        {/* Plan Badge */}
        <div className="flex items-start justify-between mb-3">
          <Badge
            variant="outline"
            className={cn("font-medium", PLAN_COLORS[template.planRequired])}
          >
            {PLAN_LABELS[template.planRequired]}
          </Badge>
          {template.usageCount > 0 && (
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Users className="h-3 w-3" />
              <span>{template.usageCount}</span>
            </div>
          )}
        </div>

        {/* Title */}
        <h3
          className="text-xl font-bold text-slate-900 mb-2 cursor-pointer hover:text-violet-700 transition-colors"
          onClick={onPreview}
        >
          {template.name}
        </h3>

        {/* Description */}
        {template.description && (
          <p className="text-sm text-slate-600 line-clamp-2">
            {template.description}
          </p>
        )}
      </CardContent>

      <CardFooter>
        <Button
          className={cn(
            "w-full",
            template.isLocked && "bg-violet-600 hover:bg-violet-700 text-white",
          )}
          onClick={handleUseTemplate}
        >
          {template.isLocked ? (
            <>
              <Lock className="h-4 w-4 mr-2" />
              Upgrade to Use
            </>
          ) : (
            "Use Template"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
