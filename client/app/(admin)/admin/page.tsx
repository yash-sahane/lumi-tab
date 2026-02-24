"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Users,
  CreditCard,
  Layers,
  Wrench,
  TrendingUp,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";
import { AdminStats } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

async function fetchStats(): Promise<AdminStats> {
  const res = await api.get<{ success: boolean; data: AdminStats }>(
    "/admin/stats",
  );
  return res.data.data;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  }).format(amount / 100); // convert paisa to rupees
}

function getInitials(name: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const planColors: Record<string, string> = {
  BASIC: "bg-zinc-100 text-zinc-700",
  PRO: "bg-violet-100 text-violet-700",
  CUSTOM: "bg-amber-100 text-amber-700",
};

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: fetchStats,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!stats) return null;

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Active Subscriptions",
      value: stats.activeSubscriptions,
      icon: CreditCard,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "Published Cards",
      value: `${stats.publishedCards} / ${stats.totalCards}`,
      icon: Layers,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
    {
      title: "Pending Requests",
      value: stats.pendingRequests,
      icon: Wrench,
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      title: "Monthly Revenue",
      value: formatCurrency(stats.monthlyRevenue),
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Platform overview and key metrics.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="flex items-center gap-4 p-5">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${stat.bg}`}
              >
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{stat.title}</p>
                <p className="text-lg font-bold">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent signups */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold">
              Recent Signups
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/users">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentSignups.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {user.name || user.email}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="secondary"
                    className={`text-xs ${planColors[user.planType] ?? ""}`}
                  >
                    {user.planType}
                  </Badge>
                </div>
              ))}
              {stats.recentSignups.length === 0 && (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No signups yet.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Users by plan */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Users by Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.usersByPlan.map((item) => {
                const pct =
                  stats.totalUsers > 0
                    ? Math.round((item.count / stats.totalUsers) * 100)
                    : 0;
                return (
                  <div key={item.plan}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-medium">{item.plan}</span>
                      <span className="text-muted-foreground">
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className={`h-full rounded-full ${
                          item.plan === "PRO"
                            ? "bg-violet-500"
                            : item.plan === "CUSTOM"
                              ? "bg-amber-500"
                              : "bg-zinc-400"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              {stats.usersByPlan.length === 0 && (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No data available.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick links */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Button variant="outline" className="h-auto py-4" asChild>
          <Link
            href="/admin/users"
            className="flex flex-col items-center gap-2"
          >
            <Users className="h-6 w-6 text-blue-600" />
            <span>Manage Users</span>
          </Link>
        </Button>
        <Button variant="outline" className="h-auto py-4" asChild>
          <Link
            href="/admin/requests"
            className="flex flex-col items-center gap-2"
          >
            <Wrench className="h-6 w-6 text-orange-600" />
            <span>View Requests ({stats.pendingRequests} pending)</span>
          </Link>
        </Button>
        <Button variant="outline" className="h-auto py-4" asChild>
          <Link
            href="/admin/audit-logs"
            className="flex flex-col items-center gap-2"
          >
            <Users className="h-6 w-6 text-zinc-600" />
            <span>Audit Logs</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
