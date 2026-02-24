"use client";

import { useQuery } from "@tanstack/react-query";
import { X, Loader2, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { PlanType } from "@/types";

interface TemplatePreviewModalProps {
  slug: string;
  isOpen: boolean;
  onClose: () => void;
}

const PLAN_LABELS: Record<PlanType, string> = {
  BASIC: "Basic",
  PRO: "Pro",
  CUSTOM: "Custom",
};

export default function TemplatePreviewModal({
  slug,
  isOpen,
  onClose,
}: TemplatePreviewModalProps) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ["template-preview", slug],
    queryFn: async () => {
      const response = await apiClient.get(`/templates/${slug}/preview`);
      return response.data.data;
    },
    enabled: isOpen && !!slug,
  });

  const template = data?.template;
  const sampleData = data?.sampleData;

  // Check if template is locked for user
  const isLocked =
    template &&
    user &&
    ((template.planRequired === "PRO" && user.planType === "BASIC") ||
      (template.planRequired === "CUSTOM" &&
        (user.planType === "BASIC" || user.planType === "PRO")));

  const handleUseTemplate = () => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/templates");
      onClose();
      return;
    }

    if (isLocked) {
      router.push("/billing?upgrade=pro");
      onClose();
      return;
    }

    router.push(`/cards/new?template=${slug}`);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] p-0 overflow-hidden">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {template && (
                <>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      {template.name}
                    </h2>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">
                        {PLAN_LABELS[template.planRequired as PlanType]}
                      </Badge>
                      {isLocked && (
                        <Badge variant="outline" className="text-violet-600">
                          <Lock className="h-3 w-3 mr-1" />
                          Locked
                        </Badge>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center gap-3">
              {template && (
                <Button onClick={handleUseTemplate}>
                  {isLocked ? "Upgrade to Use" : "Use Template"}
                </Button>
              )}
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Preview Content */}
        <div
          className="overflow-y-auto"
          style={{ maxHeight: "calc(90vh - 80px)" }}
        >
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
            </div>
          ) : (
            <div className="p-8 bg-slate-50">
              {/* Sample Portfolio Preview */}
              <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
                {/* Hero Section Preview */}
                <div className="bg-linear-to-br from-violet-600 to-indigo-700 text-white p-12 text-center">
                  <div className="w-32 h-32 rounded-full bg-white mx-auto mb-6 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sampleData?.profileImage}
                      alt={sampleData?.displayName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h1 className="text-4xl font-bold mb-2">
                    {sampleData?.displayName}
                  </h1>
                  <p className="text-xl text-violet-100 mb-4">
                    {sampleData?.title}
                  </p>
                  <p className="text-violet-100 max-w-2xl mx-auto">
                    {sampleData?.bio}
                  </p>
                </div>

                {/* Contact Section Preview */}
                <div className="p-8 border-b border-slate-200">
                  <h2 className="text-2xl font-bold text-slate-900 mb-6">
                    Contact Information
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-slate-600">Email</p>
                      <p className="font-medium text-slate-900">
                        {sampleData?.email}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Phone</p>
                      <p className="font-medium text-slate-900">
                        {sampleData?.phone}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Website</p>
                      <p className="font-medium text-slate-900">
                        {sampleData?.website}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Location</p>
                      <p className="font-medium text-slate-900">
                        {sampleData?.location}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Portfolio Section Preview */}
                <div className="p-8 border-b border-slate-200">
                  <h2 className="text-2xl font-bold text-slate-900 mb-6">
                    Portfolio
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {sampleData?.portfolioItems?.map(
                      (
                        item: {
                          title: string;
                          description: string;
                          url?: string;
                          image?: string;
                        },
                        idx: number,
                      ) => (
                        <div
                          key={idx}
                          className="group overflow-hidden rounded-lg border border-slate-200 hover:shadow-lg transition-shadow"
                        >
                          <div className="aspect-video bg-slate-100 overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          </div>
                          <div className="p-4">
                            <h3 className="font-semibold text-slate-900 mb-1">
                              {item.title}
                            </h3>
                            <p className="text-sm text-slate-600">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                </div>

                {/* Social Links Preview */}
                <div className="p-8">
                  <h2 className="text-2xl font-bold text-slate-900 mb-6">
                    Connect With Me
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    {sampleData?.socialLinks?.map(
                      (
                        link: { platform: string; url: string },
                        idx: number,
                      ) => (
                        <Button key={idx} variant="outline">
                          {link.platform}
                        </Button>
                      ),
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="bg-slate-50 px-8 py-4 text-center text-sm text-slate-600 border-t border-slate-200">
                  Powered by LumiTab
                </div>
              </div>

              {/* Info Banner */}
              <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <p className="text-sm text-blue-800">
                  This is a preview with sample data. Your actual card will use
                  your own information.
                </p>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
