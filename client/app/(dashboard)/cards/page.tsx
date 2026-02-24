"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  MoreVertical,
  Eye,
  Pencil,
  Copy,
  Trash2,
  Globe,
  GlobeLock,
  ExternalLink,
  Search,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { api, apiCall } from "@/lib/api";
import { useAuthStore } from "@/stores";
import { toast } from "sonner";
import type { Card as CardType, CardStatus, ProfileData } from "@/types";

// Plan card limits
const PLAN_LIMITS: Record<string, number> = {
  BASIC: 1,
  PRO: 5,
  CUSTOM: 100,
};

function useDebounce(value: string, delay: number) {
  const [debounced, setDebounced] = useState(value);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(() => setDebounced(value), delay);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [value, delay]);

  return debounced;
}

export default function CardsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deleteTarget, setDeleteTarget] = useState<CardType | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  // Fetch cards
  const {
    data: cards = [],
    isLoading,
    error,
  } = useQuery<CardType[]>({
    queryKey: ["cards", debouncedSearch, statusFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (statusFilter !== "all") params.set("status", statusFilter);
      return apiCall(api.get(`/cards?${params.toString()}`));
    },
  });

  // Fetch card stats
  const { data: stats } = useQuery<{
    total: number;
    published: number;
    draft: number;
    totalViews: number;
  }>({
    queryKey: ["cards", "stats"],
    queryFn: () => apiCall(api.get("/cards/stats")),
  });

  // Publish mutation
  const publishMutation = useMutation({
    mutationFn: (id: string) => apiCall(api.post(`/cards/${id}/publish`)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      toast.success("Card published successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  // Unpublish mutation
  const unpublishMutation = useMutation({
    mutationFn: (id: string) => apiCall(api.post(`/cards/${id}/unpublish`)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      toast.success("Card unpublished");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  // Clone mutation
  const cloneMutation = useMutation({
    mutationFn: (id: string) => apiCall(api.post(`/cards/${id}/clone`)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      toast.success("Card cloned successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiCall(api.delete(`/cards/${id}`)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      setDeleteTarget(null);
      toast.success("Card deleted");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const planLimit = PLAN_LIMITS[user?.planType || "BASIC"] || 1;
  const canCreateMore = (stats?.total ?? cards.length) < planLimit;

  const getStatusBadge = (status: CardStatus) => {
    switch (status) {
      case "PUBLISHED":
        return (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
            Published
          </Badge>
        );
      case "DRAFT":
        return <Badge variant="secondary">Draft</Badge>;
      case "UNPUBLISHED":
        return <Badge variant="outline">Unpublished</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            My Cards
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mt-1">
            {stats
              ? `${stats.total} card${stats.total !== 1 ? "s" : ""} · ${stats.published} published · ${planLimit - stats.total} remaining`
              : "Manage your portfolio cards"}
          </p>
        </div>
        <Link href={canCreateMore ? "/cards/new" : "#"}>
          <Button disabled={!canCreateMore}>
            <Plus className="mr-2 h-4 w-4" />
            Create Card
          </Button>
        </Link>
      </div>

      {/* Filters */}
      {(cards.length > 0 || search || statusFilter !== "all") && (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input
              placeholder="Search cards..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="DRAFT">Draft</SelectItem>
              <SelectItem value="PUBLISHED">Published</SelectItem>
              <SelectItem value="UNPUBLISHED">Unpublished</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-40 w-full rounded-md" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <Card className="border-red-200 dark:border-red-900">
          <CardHeader className="text-center py-8">
            <CardTitle className="text-red-600">Failed to load cards</CardTitle>
            <CardDescription>{(error as Error).message}</CardDescription>
          </CardHeader>
        </Card>
      )}

      {/* Empty State */}
      {!isLoading &&
        !error &&
        cards.length === 0 &&
        !search &&
        statusFilter === "all" && (
          <Card>
            <CardHeader className="text-center py-12">
              <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-violet-100 dark:bg-violet-950 flex items-center justify-center">
                <Plus className="h-8 w-8 text-violet-600 dark:text-violet-400" />
              </div>
              <CardTitle>No cards yet</CardTitle>
              <CardDescription>
                Create your first portfolio card to get started
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center pb-12">
              <Link href="/cards/new">
                <Button size="lg">
                  <Plus className="mr-2 h-5 w-5" />
                  Create Your First Card
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

      {/* No Results */}
      {!isLoading &&
        !error &&
        cards.length === 0 &&
        (search || statusFilter !== "all") && (
          <Card>
            <CardHeader className="text-center py-8">
              <CardTitle className="text-lg">
                No cards match your filters
              </CardTitle>
              <CardDescription>
                Try adjusting your search or filter criteria
              </CardDescription>
            </CardHeader>
          </Card>
        )}

      {/* Cards Grid */}
      {!isLoading && cards.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <Card
              key={card.id}
              className="group relative overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Template Thumbnail */}
              <div className="relative h-40 bg-linear-to-br from-violet-100 to-indigo-100 dark:from-violet-950 dark:to-indigo-950">
                {card.template?.thumbnailUrl ? (
                  <Image
                    src={card.template.thumbnailUrl}
                    alt={card.template.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-violet-400">
                    <Globe className="h-12 w-12" />
                  </div>
                )}
                <div className="absolute top-2 left-2">
                  {getStatusBadge(card.status)}
                </div>
                {/* Actions dropdown */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="h-8 w-8"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => router.push(`/cards/${card.id}`)}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => router.push(`/cards/${card.id}/edit`)}
                      >
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit Card
                      </DropdownMenuItem>
                      {card.status === "PUBLISHED" && (
                        <DropdownMenuItem asChild>
                          <a
                            href={`/p/${card.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="mr-2 h-4 w-4" />
                            View Live
                          </a>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      {card.status !== "PUBLISHED" ? (
                        <DropdownMenuItem
                          onClick={() => publishMutation.mutate(card.id)}
                          disabled={publishMutation.isPending}
                        >
                          <Globe className="mr-2 h-4 w-4" />
                          Publish
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem
                          onClick={() => unpublishMutation.mutate(card.id)}
                          disabled={unpublishMutation.isPending}
                        >
                          <GlobeLock className="mr-2 h-4 w-4" />
                          Unpublish
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        onClick={() => cloneMutation.mutate(card.id)}
                        disabled={cloneMutation.isPending || !canCreateMore}
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        Clone
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-red-600 dark:text-red-400"
                        onClick={() => setDeleteTarget(card)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {/* Card Info */}
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <CardTitle className="text-base truncate">
                      {(card.profileData as ProfileData)?.displayName ||
                        "Untitled Card"}
                    </CardTitle>
                    <CardDescription className="truncate">
                      {(card.profileData as ProfileData)?.title || card.slug}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>{card.template?.name || "Custom"}</span>
                  <span>{new Date(card.updatedAt).toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Plan Limit Warning */}
      {!canCreateMore && cards.length > 0 && (
        <Card className="border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/20">
          <CardHeader>
            <CardTitle className="text-amber-800 dark:text-amber-200 text-base">
              Card limit reached
            </CardTitle>
            <CardDescription className="text-amber-700 dark:text-amber-300">
              You&apos;ve used all {planLimit} card{planLimit !== 1 ? "s" : ""}{" "}
              on your {user?.planType} plan. Upgrade to create more.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/dashboard/billing?upgrade=pro")}
            >
              Upgrade Plan
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Card</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;
              {(deleteTarget?.profileData as ProfileData)?.displayName ||
                "this card"}
              &quot;? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() =>
                deleteTarget && deleteMutation.mutate(deleteTarget.id)
              }
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
