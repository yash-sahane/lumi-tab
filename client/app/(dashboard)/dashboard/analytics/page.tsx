"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Eye,
  MousePointerClick,
  Scan,
  TrendingUp,
  TrendingDown,
  CalendarDays,
  ArrowRight,
  Download,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { api, apiCall } from "@/lib/api";
import { usePlanGate } from "@/lib/usePlanGate";
import { UpgradeDialog } from "@/components/billing/UpgradeDialog";
import type { OverviewStats } from "@/types";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

// ==================== DATE RANGES ====================

const DATE_RANGES = [
  { label: "Last 7 days", value: "7d" },
  { label: "Last 30 days", value: "30d" },
  { label: "Last 90 days", value: "90d" },
  { label: "All time", value: "all" },
];

function getDateRange(range: string): { startDate?: string; endDate?: string } {
  if (range === "all") return {};
  const days = parseInt(range);
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);
  return {
    startDate: start.toISOString(),
    endDate: end.toISOString(),
  };
}

// ==================== COMPONENT ====================

export default function AnalyticsOverviewPage() {
  const [dateRange, setDateRange] = useState("30d");
  const { isPro, promptUpgrade, upgradeReason, closeUpgradeDialog } =
    usePlanGate();

  const dateParams = useMemo(() => getDateRange(dateRange), [dateRange]);

  const { data: stats, isLoading } = useQuery<OverviewStats>({
    queryKey: ["analytics", "overview", dateRange],
    queryFn: () =>
      apiCall(
        api.get("/analytics/overview", {
          params: dateParams,
        }),
      ),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            Analytics
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Track engagement across all your cards
          </p>
        </div>
        <Select value={dateRange} onValueChange={setDateRange}>
          <SelectTrigger className="w-44">
            <CalendarDays className="h-4 w-4 mr-2 text-zinc-400" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DATE_RANGES.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Stats Cards */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <Eye className="h-4 w-4 text-violet-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.totalViews.toLocaleString() ?? 0}
              </div>
              {stats?.viewsTrend !== undefined && stats.viewsTrend !== 0 && (
                <p
                  className={`text-xs flex items-center gap-1 mt-1 ${stats.viewsTrend > 0 ? "text-green-600" : "text-red-500"}`}
                >
                  {stats.viewsTrend > 0 ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {stats.viewsTrend > 0 ? "+" : ""}
                  {stats.viewsTrend}% vs previous period
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Clicks
              </CardTitle>
              <MousePointerClick className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.totalClicks.toLocaleString() ?? 0}
              </div>
              <p className="text-xs text-zinc-500 mt-1">
                Email, phone, social & portfolio
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Scans</CardTitle>
              <Scan className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.totalScans.toLocaleString() ?? 0}
              </div>
              <p className="text-xs text-zinc-500 mt-1">QR / NFC scans</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Cards
              </CardTitle>
              <Badge variant="secondary">{stats?.totalCards ?? 0}</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.topCards?.length ?? 0}
              </div>
              <p className="text-xs text-zinc-500 mt-1">Cards with views</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Views Over Time Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Views Over Time</CardTitle>
          <CardDescription>Daily page views across all cards</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-72 w-full" />
          ) : stats?.viewsByDay && stats.viewsByDay.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.viewsByDay}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(d) =>
                    new Date(String(d)).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })
                  }
                />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip
                  labelFormatter={(d) =>
                    new Date(String(d)).toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })
                  }
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#7c3aed"
                  strokeWidth={2}
                  dot={false}
                  name="Views"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-72 text-zinc-400">
              No view data yet. Publish a card to start tracking.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Performing Cards */}
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Cards</CardTitle>
          <CardDescription>Your most viewed cards</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-60 w-full" />
          ) : stats?.topCards && stats.topCards.length > 0 ? (
            <div className="space-y-4">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={stats.topCards}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border))"
                  />
                  <XAxis dataKey="displayName" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="views"
                    fill="#7c3aed"
                    radius={[4, 4, 0, 0]}
                    name="Views"
                  />
                  <Bar
                    dataKey="clicks"
                    fill="#3b82f6"
                    radius={[4, 4, 0, 0]}
                    name="Clicks"
                  />
                </BarChart>
              </ResponsiveContainer>

              {/* Table */}
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-zinc-50 dark:bg-zinc-800/50">
                    <tr>
                      <th className="text-left px-4 py-2 font-medium text-zinc-500">
                        Card
                      </th>
                      <th className="text-right px-4 py-2 font-medium text-zinc-500">
                        Views
                      </th>
                      <th className="text-right px-4 py-2 font-medium text-zinc-500">
                        Clicks
                      </th>
                      <th className="text-right px-4 py-2 font-medium text-zinc-500" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {stats.topCards.map((card) => (
                      <tr key={card.id}>
                        <td className="px-4 py-2">
                          <div>
                            <p className="font-medium text-zinc-900 dark:text-zinc-100">
                              {card.displayName}
                            </p>
                            <p className="text-xs text-zinc-500">
                              /p/{card.slug}
                            </p>
                          </div>
                        </td>
                        <td className="text-right px-4 py-2">
                          {card.views.toLocaleString()}
                        </td>
                        <td className="text-right px-4 py-2">
                          {card.clicks.toLocaleString()}
                        </td>
                        <td className="text-right px-4 py-2">
                          <Link href={`/dashboard/analytics/${card.id}`}>
                            <Button variant="ghost" size="sm">
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-60 text-zinc-400">
              No card data yet
            </div>
          )}
        </CardContent>
      </Card>

      {/* CSV Export (Pro) */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Export Data</CardTitle>
              <CardDescription>Download analytics as CSV</CardDescription>
            </div>
            {!isPro && (
              <Badge variant="secondary" className="gap-1">
                <Lock className="h-3 w-3" />
                PRO
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            disabled={!isPro}
            onClick={() => {
              if (!isPro) {
                promptUpgrade("Export analytics data to CSV");
                return;
              }
              // For overview, we don't export CSV (per-card only) — link to cards
            }}
          >
            <Download className="mr-2 h-4 w-4" />
            {isPro
              ? "Select a card to export its analytics"
              : "Upgrade to Pro to export CSV"}
          </Button>
        </CardContent>
      </Card>

      <UpgradeDialog
        open={!!upgradeReason}
        reason={upgradeReason}
        onClose={closeUpgradeDialog}
      />
    </div>
  );
}
