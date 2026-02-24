"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  CheckCheck,
  Trash2,
  Check,
  Info,
  CreditCard,
  Wrench,
  HeadphonesIcon,
  Loader2,
} from "lucide-react";
import { api } from "@/lib/api";
import { Notification, NotificationType } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

// ─── helpers ────────────────────────────────────────────────────────────────

function typeIcon(type: NotificationType) {
  switch (type) {
    case "PAYMENT":
      return <CreditCard className="h-5 w-5 text-green-500" />;
    case "CUSTOM_REQUEST":
      return <Wrench className="h-5 w-5 text-blue-500" />;
    case "SUPPORT":
      return <HeadphonesIcon className="h-5 w-5 text-purple-500" />;
    default:
      return <Info className="h-5 w-5 text-muted-foreground" />;
  }
}

function typeLabel(type: NotificationType) {
  switch (type) {
    case "PAYMENT":
      return "Payment";
    case "CUSTOM_REQUEST":
      return "Custom Request";
    case "SUPPORT":
      return "Support";
    default:
      return "System";
  }
}

function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} minute${mins !== 1 ? "s" : ""} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs !== 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days !== 1 ? "s" : ""} ago`;
}

// ─── api calls ──────────────────────────────────────────────────────────────

interface NotificationsResponse {
  notifications: Notification[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    unreadCount?: number;
  };
}

async function fetchNotifications(
  isRead?: boolean,
  page = 1,
): Promise<NotificationsResponse> {
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (isRead !== undefined) params.set("isRead", String(isRead));
  const res = await api.get<{
    success: boolean;
    data: Notification[];
    meta: NotificationsResponse["meta"];
  }>(`/notifications?${params.toString()}`);
  return {
    notifications: res.data.data,
    meta: res.data.meta ?? {
      page,
      limit: 20,
      total: res.data.data.length,
      totalPages: 1,
    },
  };
}

// ─── component ──────────────────────────────────────────────────────────────

export default function NotificationsPage() {
  const [tab, setTab] = useState<"all" | "unread">("all");
  const queryClient = useQueryClient();

  const isReadFilter = tab === "unread" ? false : undefined;

  const { data, isLoading } = useQuery({
    queryKey: ["notifications-list", tab],
    queryFn: () => fetchNotifications(isReadFilter),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["notifications-list"] });
    queryClient.invalidateQueries({ queryKey: ["notifications-unread-count"] });
    queryClient.invalidateQueries({ queryKey: ["notifications-recent"] });
  };

  const markAsRead = useMutation({
    mutationFn: (id: string) => api.patch(`/notifications/${id}/read`),
    onSuccess: invalidate,
  });

  const markAllAsRead = useMutation({
    mutationFn: () => api.patch("/notifications/read-all"),
    onSuccess: () => {
      invalidate();
      toast.success("All notifications marked as read");
    },
  });

  const deleteNotif = useMutation({
    mutationFn: (id: string) => api.delete(`/notifications/${id}`),
    onSuccess: () => {
      invalidate();
      toast.success("Notification deleted");
    },
  });

  const deleteRead = useMutation({
    mutationFn: () => api.delete("/notifications/read"),
    onSuccess: (res) => {
      invalidate();
      const count = (res.data as { data: { count: number } }).data.count;
      toast.success(
        `${count} read notification${count !== 1 ? "s" : ""} deleted`,
      );
    },
  });

  const notifications = data?.notifications ?? [];
  const unreadCount = data?.meta.unreadCount ?? 0;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            Stay up to date with your account activity.
          </p>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAllAsRead.mutate()}
              disabled={markAllAsRead.isPending}
            >
              {markAllAsRead.isPending ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              ) : (
                <CheckCheck className="mr-1.5 h-4 w-4" />
              )}
              Mark all read
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => deleteRead.mutate()}
            disabled={deleteRead.isPending}
          >
            {deleteRead.isPending ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="mr-1.5 h-4 w-4" />
            )}
            Clear read
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={(v) => setTab(v as "all" | "unread")}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="unread" className="gap-1.5">
            Unread
            {unreadCount > 0 && (
              <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                {unreadCount}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : notifications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Bell className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">
                {tab === "unread"
                  ? "No unread notifications"
                  : "No notifications yet"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {tab === "unread"
                  ? "You&apos;re all caught up!"
                  : "We&apos;ll notify you when something important happens."}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y">
            {notifications.map((notif, idx) => (
              <li
                key={notif.id}
                className={cn(
                  "group flex gap-4 px-5 py-4 transition-colors hover:bg-muted/40",
                  !notif.isRead && "bg-muted/20",
                )}
              >
                {/* Unread dot */}
                <div className="flex shrink-0 flex-col items-center gap-2 pt-1">
                  <div
                    className={cn(
                      "h-2 w-2 rounded-full transition-colors",
                      notif.isRead ? "bg-transparent" : "bg-primary",
                    )}
                  />
                  {idx < notifications.length - 1 && (
                    <Separator orientation="vertical" className="flex-1" />
                  )}
                </div>

                {/* Icon */}
                <div className="mt-0.5 shrink-0">{typeIcon(notif.type)}</div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium">{notif.title}</span>
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 py-0 h-5"
                    >
                      {typeLabel(notif.type)}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {notif.message}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground/60">
                    {relativeTime(notif.createdAt)}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-start gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  {!notif.isRead && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      title="Mark as read"
                      onClick={() => markAsRead.mutate(notif.id)}
                      disabled={markAsRead.isPending}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 hover:text-destructive"
                    title="Delete notification"
                    onClick={() => deleteNotif.mutate(notif.id)}
                    disabled={deleteNotif.isPending}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
