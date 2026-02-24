"use client";

import { use } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  Mail,
  Calendar,
  CreditCard,
  Layers,
  Wrench,
  Bell,
  CheckCircle,
  XCircle,
  Save,
} from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";
import { AdminUserDetail, PlanType, UserRole } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useState } from "react";

function getInitials(name: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery({
    queryKey: ["admin-user", id],
    queryFn: async (): Promise<AdminUserDetail> => {
      const res = await api.get(`/admin/users/${id}`);
      return res.data.data;
    },
  });

  const [editPlan, setEditPlan] = useState<PlanType | null>(null);
  const [editRole, setEditRole] = useState<UserRole | null>(null);

  const updateMutation = useMutation({
    mutationFn: (data: Partial<{ planType: PlanType; role: UserRole }>) =>
      api.patch(`/admin/users/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-user", id] });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("User updated");
      setEditPlan(null);
      setEditRole(null);
    },
    onError: () => toast.error("Failed to update user"),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-24 text-center text-muted-foreground">
        User not found.
      </div>
    );
  }

  const currentPlan = editPlan ?? user.planType;
  const currentRole = editRole ?? user.role;
  const hasChanges = editPlan !== null || editRole !== null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Detail</h1>
          <p className="text-sm text-muted-foreground">{user.email}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main info */}
        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <Avatar className="h-20 w-20">
                <AvatarImage src={user.avatarUrl ?? undefined} />
                <AvatarFallback className="text-xl">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-4">
                <div>
                  <h2 className="text-xl font-bold">
                    {user.name || "No name"}
                  </h2>
                  <p className="text-muted-foreground">{user.email}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge
                    variant="secondary"
                    className={
                      user.role === "ADMIN"
                        ? "bg-red-100 text-red-700"
                        : "bg-blue-100 text-blue-700"
                    }
                  >
                    {user.role}
                  </Badge>
                  <Badge
                    variant="secondary"
                    className={
                      user.planType === "PRO"
                        ? "bg-violet-100 text-violet-700"
                        : user.planType === "CUSTOM"
                          ? "bg-amber-100 text-amber-700"
                          : ""
                    }
                  >
                    {user.planType} Plan
                  </Badge>
                  {user.emailVerified ? (
                    <Badge
                      variant="secondary"
                      className="bg-green-100 text-green-700"
                    >
                      <CheckCircle className="mr-1 h-3 w-3" />
                      Verified
                    </Badge>
                  ) : (
                    <Badge
                      variant="secondary"
                      className="bg-red-100 text-red-700"
                    >
                      <XCircle className="mr-1 h-3 w-3" />
                      Unverified
                    </Badge>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>
                      Joined{" "}
                      {new Date(user.createdAt).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  {user.subscription && (
                    <div className="flex items-center gap-2 text-sm">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                      <span>
                        Subscription: {user.subscription.status}
                        {user.subscription.cancelAtPeriodEnd && " (cancelling)"}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <Separator className="my-6" />

            {/* Admin controls */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">Admin Overrides</h3>
              <div className="flex flex-wrap items-end gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Plan</label>
                  <Select
                    value={currentPlan}
                    onValueChange={(v) => setEditPlan(v as PlanType)}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BASIC">Basic</SelectItem>
                      <SelectItem value="PRO">Pro</SelectItem>
                      <SelectItem value="CUSTOM">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Role</label>
                  <Select
                    value={currentRole}
                    onValueChange={(v) => setEditRole(v as UserRole)}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USER">User</SelectItem>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {hasChanges && (
                  <Button
                    size="sm"
                    onClick={() => {
                      const changes: Partial<{
                        planType: PlanType;
                        role: UserRole;
                      }> = {};
                      if (editPlan) changes.planType = editPlan;
                      if (editRole) changes.role = editRole;
                      updateMutation.mutate(changes);
                    }}
                    disabled={updateMutation.isPending}
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-1.5 h-4 w-4" />
                    )}
                    Save Changes
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Counts sidebar */}
        <div className="space-y-4">
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <Layers className="h-5 w-5 text-violet-600" />
              <div>
                <p className="text-sm text-muted-foreground">Cards</p>
                <p className="text-lg font-bold">{user._count.cards}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <Wrench className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-muted-foreground">Requests</p>
                <p className="text-lg font-bold">
                  {user._count.customRequests}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <Bell className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Notifications</p>
                <p className="text-lg font-bold">{user._count.notifications}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent cards */}
      {user.cards.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Recent Cards
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {user.cards.map((card) => (
                <div
                  key={card.id}
                  className="flex items-center justify-between py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {(card.profileData as { displayName?: string })
                        ?.displayName || card.slug}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      /p/{card.slug}
                    </p>
                  </div>
                  <Badge
                    variant={
                      card.status === "PUBLISHED" ? "default" : "secondary"
                    }
                  >
                    {card.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent requests */}
      {user.customRequests.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Recent Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {user.customRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between py-3"
                >
                  <p className="min-w-0 truncate text-sm">
                    {req.description.slice(0, 80)}
                    {req.description.length > 80 ? "…" : ""}
                  </p>
                  <Badge variant="outline" className="ml-2 shrink-0">
                    {req.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
