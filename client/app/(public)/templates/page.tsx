"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { PlanType } from "@/types";
import { Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import TemplateCard from "@/components/templates/TemplateCard";
import TemplatePreviewModal from "@/components/templates/TemplatePreviewModal";
import { apiClient } from "@/lib/api";

interface Template {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  thumbnailUrl: string;
  previewUrl: string | null;
  planRequired: PlanType;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  isLocked: boolean;
  usageCount: number;
  createdAt: string;
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export default function TemplatesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [planFilter, setPlanFilter] = useState<"ALL" | PlanType>("ALL");
  const [previewSlug, setPreviewSlug] = useState<string | null>(null);

  // Fetch templates
  const { data: templates, isLoading } = useQuery({
    queryKey: ["templates", debouncedSearch, planFilter],
    queryFn: async () => {
      const params: Record<string, string> = {};

      if (debouncedSearch) {
        params.search = debouncedSearch;
      }

      if (planFilter !== "ALL") {
        params.plan = planFilter;
      }

      const response = await apiClient.get("/templates", { params });
      return response.data.data as Template[];
    },
  });

  const featuredTemplates = templates?.filter((t) => t.isFeatured) || [];
  const regularTemplates = templates?.filter((t) => !t.isFeatured) || [];

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-white to-violet-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-slate-900 mb-4">
              Template Gallery
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Choose from our professionally designed templates and create your
              stunning portfolio in minutes
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 max-w-3xl mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
              <Input
                type="text"
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={planFilter}
              onValueChange={(value: any) => setPlanFilter(value)}
            >
              <SelectTrigger className="w-full sm:w-45">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by plan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Plans</SelectItem>
                <SelectItem value="BASIC">Basic</SelectItem>
                <SelectItem value="PRO">Pro</SelectItem>
                <SelectItem value="CUSTOM">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-100 bg-white rounded-lg border border-slate-200 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <>
            {/* Featured Templates */}
            {featuredTemplates.length > 0 && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                  ⭐ Featured Templates
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {featuredTemplates.map((template) => (
                    <TemplateCard
                      key={template.id}
                      template={template}
                      onPreview={() => setPreviewSlug(template.slug)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Regular Templates */}
            {regularTemplates.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-6">
                  All Templates
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {regularTemplates.map((template) => (
                    <TemplateCard
                      key={template.id}
                      template={template}
                      onPreview={() => setPreviewSlug(template.slug)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && templates?.length === 0 && (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
                  <Search className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  No templates found
                </h3>
                <p className="text-slate-600 mb-6">
                  Try adjusting your search or filter criteria
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchQuery("");
                    setPlanFilter("ALL");
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Preview Modal */}
      {previewSlug && (
        <TemplatePreviewModal
          slug={previewSlug}
          isOpen={!!previewSlug}
          onClose={() => setPreviewSlug(null)}
        />
      )}
    </div>
  );
}
