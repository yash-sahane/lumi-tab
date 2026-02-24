"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  Lock,
  Eye,
  Users,
  Layers,
  Palette,
  Type,
  Grid,
  Loader2,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { apiClient } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { PlanType, TemplateData } from "@/types";
import { cn } from "@/lib/utils";
import { useState } from "react";
import TemplatePreviewModal from "@/components/templates/TemplatePreviewModal";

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

interface TemplateDetail {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  thumbnailUrl: string;
  previewUrl: string | null;
  templateData: TemplateData;
  planRequired: PlanType;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  isLocked: boolean;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

export default function TemplateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const { isAuthenticated } = useAuthStore();
  const [showPreview, setShowPreview] = useState(false);

  const {
    data: template,
    isLoading,
    error,
  } = useQuery<TemplateDetail>({
    queryKey: ["template", slug],
    queryFn: async () => {
      const response = await apiClient.get(`/templates/${slug}`);
      return response.data.data;
    },
    enabled: !!slug,
  });

  const handleUseTemplate = () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/templates/${slug}`);
      return;
    }

    if (template?.isLocked) {
      router.push("/billing?upgrade=pro");
      return;
    }

    router.push(`/cards/new?template=${slug}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  if (error || !template) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Template not found
        </h2>
        <p className="text-slate-600">
          The template you&apos;re looking for doesn&apos;t exist or has been
          removed.
        </p>
        <Button onClick={() => router.push("/templates")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Templates
        </Button>
      </div>
    );
  }

  const { templateData } = template;
  const features = templateData?.features;
  const defaultStyles = templateData?.defaultStyles;
  const sections = templateData?.sections || [];

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-white to-violet-50">
      {/* Breadcrumb / Back */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/templates")}
            className="text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Templates
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Thumbnail & Preview */}
          <div className="lg:col-span-2">
            <div className="relative rounded-xl overflow-hidden bg-white border border-slate-200 shadow-sm">
              {/* Featured Badge */}
              {template.isFeatured && (
                <div className="absolute top-4 right-4 z-10">
                  <Badge className="bg-violet-600 text-white gap-1">
                    <Star className="h-3 w-3" />
                    Featured
                  </Badge>
                </div>
              )}

              {/* Thumbnail */}
              <div className="relative h-100 md:h-125 bg-slate-100">
                <Image
                  src={template.thumbnailUrl}
                  alt={template.name}
                  fill
                  className="object-cover"
                  unoptimized
                  priority
                />
                {template.isLocked && (
                  <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center">
                    <div className="bg-white/90 rounded-full p-6">
                      <Lock className="h-10 w-10 text-slate-700" />
                    </div>
                  </div>
                )}
              </div>

              {/* Preview Button Overlay */}
              <div className="absolute bottom-4 right-4">
                <Button
                  variant="secondary"
                  className="gap-2 shadow-lg"
                  onClick={() => setShowPreview(true)}
                >
                  <Eye className="h-4 w-4" />
                  Live Preview
                </Button>
              </div>
            </div>

            {/* Template Sections */}
            {sections.length > 0 && (
              <Card className="mt-6">
                <CardContent className="pt-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <Layers className="h-5 w-5 text-violet-600" />
                    Template Sections
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {sections.map((section) => (
                      <div
                        key={section.id}
                        className={cn(
                          "flex items-center gap-2 rounded-lg border p-3 text-sm",
                          section.required
                            ? "border-violet-200 bg-violet-50 text-violet-700"
                            : "border-slate-200 bg-slate-50 text-slate-600",
                        )}
                      >
                        <Grid className="h-4 w-4 shrink-0" />
                        <span className="capitalize font-medium">
                          {section.type}
                        </span>
                        {section.required && (
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1 py-0 ml-auto"
                          >
                            Required
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Details & Actions */}
          <div className="space-y-6">
            {/* Template Info Card */}
            <Card>
              <CardContent className="pt-6 space-y-4">
                {/* Plan Badge */}
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={cn(
                      "font-medium",
                      PLAN_COLORS[template.planRequired],
                    )}
                  >
                    {PLAN_LABELS[template.planRequired]}
                  </Badge>
                  {template.isLocked && (
                    <Badge
                      variant="outline"
                      className="text-violet-600 border-violet-200"
                    >
                      <Lock className="h-3 w-3 mr-1" />
                      Locked
                    </Badge>
                  )}
                </div>

                {/* Name */}
                <h1 className="text-2xl font-bold text-slate-900">
                  {template.name}
                </h1>

                {/* Description */}
                {template.description && (
                  <p className="text-slate-600 leading-relaxed">
                    {template.description}
                  </p>
                )}

                {/* Usage Count */}
                {template.usageCount > 0 && (
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Users className="h-4 w-4" />
                    <span>
                      Used by {template.usageCount}{" "}
                      {template.usageCount === 1 ? "person" : "people"}
                    </span>
                  </div>
                )}

                <Separator />

                {/* CTA Button */}
                <Button
                  className={cn(
                    "w-full text-base py-5",
                    template.isLocked
                      ? "bg-violet-600 hover:bg-violet-700 text-white"
                      : "",
                  )}
                  onClick={handleUseTemplate}
                  size="lg"
                >
                  {template.isLocked ? (
                    <>
                      <Lock className="h-4 w-4 mr-2" />
                      Upgrade to Use
                    </>
                  ) : (
                    "Use This Template"
                  )}
                </Button>

                <Button
                  variant="outline"
                  className="w-full gap-2"
                  onClick={() => setShowPreview(true)}
                >
                  <Eye className="h-4 w-4" />
                  Preview with Sample Data
                </Button>
              </CardContent>
            </Card>

            {/* Features Card */}
            {features && (
              <Card>
                <CardContent className="pt-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">
                    Features
                  </h3>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3 text-sm">
                      <div
                        className={cn(
                          "h-2 w-2 rounded-full",
                          features.allowImageUpload
                            ? "bg-green-500"
                            : "bg-slate-300",
                        )}
                      />
                      <span className="text-slate-700">Image Upload</span>
                    </li>
                    <li className="flex items-center gap-3 text-sm">
                      <div
                        className={cn(
                          "h-2 w-2 rounded-full",
                          features.allowSectionReorder
                            ? "bg-green-500"
                            : "bg-slate-300",
                        )}
                      />
                      <span className="text-slate-700">Section Reorder</span>
                    </li>
                    <li className="flex items-center gap-3 text-sm">
                      <div
                        className={cn(
                          "h-2 w-2 rounded-full",
                          features.allowCustomColors
                            ? "bg-green-500"
                            : "bg-slate-300",
                        )}
                      />
                      <span className="text-slate-700">Custom Colors</span>
                    </li>
                    <li className="flex items-center gap-3 text-sm">
                      <div className="h-2 w-2 rounded-full bg-violet-500" />
                      <span className="text-slate-700">
                        Up to {features.maxPortfolioItems} portfolio items
                      </span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Styles Card */}
            {defaultStyles && (
              <Card>
                <CardContent className="pt-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">
                    Default Styles
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-slate-600">
                        <Palette className="h-4 w-4" />
                        Color Palette
                      </span>
                      <span className="font-medium text-slate-900 capitalize">
                        {defaultStyles.colorPalette}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-slate-600">
                        <Type className="h-4 w-4" />
                        Font
                      </span>
                      <span className="font-medium text-slate-900 capitalize">
                        {defaultStyles.fontFamily}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-slate-600">
                        <Grid className="h-4 w-4" />
                        Layout
                      </span>
                      <span className="font-medium text-slate-900 capitalize">
                        {templateData?.layout?.replace(/-/g, " ") || "Default"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {showPreview && (
        <TemplatePreviewModal
          slug={slug}
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
        />
      )}
    </div>
  );
}
