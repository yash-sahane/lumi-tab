"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Palette, Star, Eye, EyeOff } from "lucide-react";
import { api } from "@/lib/api";
import { Template } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

export default function AdminTemplatesPage() {
  const queryClient = useQueryClient();

  const { data: templates, isLoading } = useQuery({
    queryKey: ["admin-templates"],
    queryFn: async (): Promise<Template[]> => {
      const res = await api.get("/templates?all=true");
      return res.data.data;
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/templates/${id}/toggle`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-templates"] });
      toast.success("Template status updated");
    },
    onError: () => toast.error("Failed to update template"),
  });

  const featureMutation = useMutation({
    mutationFn: ({ id, isFeatured }: { id: string; isFeatured: boolean }) =>
      api.put(`/admin/templates/${id}`, { isFeatured }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-templates"] });
      toast.success("Featured status updated");
    },
    onError: () => toast.error("Failed to update featured status"),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const items = templates ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Template Management
          </h1>
          <p className="text-sm text-muted-foreground">
            {items.length} templates in the system.
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <Palette className="h-10 w-10 text-muted-foreground/40" />
            <p className="font-medium">No templates yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((tpl) => (
            <Card key={tpl.id} className="overflow-hidden">
              <div className="aspect-video bg-muted">
                {tpl.thumbnailUrl && (
                  <img
                    src={tpl.thumbnailUrl}
                    alt={tpl.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <CardContent className="p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-semibold">{tpl.name}</h3>
                  <div className="flex gap-1">
                    {tpl.isFeatured && (
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    )}
                    {tpl.isActive ? (
                      <Eye className="h-4 w-4 text-green-600" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-red-500" />
                    )}
                  </div>
                </div>
                <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
                  {tpl.description || "No description."}
                </p>
                <div className="mb-3 flex items-center justify-between">
                  <Badge variant="outline">{tpl.planRequired}</Badge>
                  <span className="text-xs text-muted-foreground">
                    Order: {tpl.sortOrder}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t pt-3">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={tpl.isActive}
                      onCheckedChange={() => toggleMutation.mutate(tpl.id)}
                      disabled={toggleMutation.isPending}
                    />
                    <span className="text-xs text-muted-foreground">
                      {tpl.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <Button
                    variant={tpl.isFeatured ? "default" : "outline"}
                    size="sm"
                    className="h-7 gap-1 text-xs"
                    onClick={() =>
                      featureMutation.mutate({
                        id: tpl.id,
                        isFeatured: !tpl.isFeatured,
                      })
                    }
                    disabled={featureMutation.isPending}
                  >
                    <Star className="h-3 w-3" />
                    {tpl.isFeatured ? "Featured" : "Feature"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
