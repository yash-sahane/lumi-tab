"use client";

import { use, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Eye,
  MousePointerClick,
  Scan,
  Users,
  CalendarDays,
  Download,
  Lock,
  Globe,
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
import type { AnalyticsSummary } from "@/types";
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
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { toast } from "sonner";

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

const COUNTRY_COLORS = [
  "#7c3aed",
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#f97316",
];

const CLICK_TYPE_LABELS: Record<string, string> = {
  click_email: "Email",
  click_phone: "Phone",
  click_website: "Website",
  click_social: "Social",
  click_portfolio: "Portfolio",
  download_vcard: "vCard Download",
};

// ==================== COMPONENT ====================

export default function CardAnalyticsPage({
  params,
}: {
  params: Promise<{ cardId: string }>;
}) {
  const { cardId } = use(params);
  const router = useRouter();
  const [dateRange, setDateRange] = useState("30d");
  const { isPro, promptUpgrade, upgradeReason, closeUpgradeDialog } =
    usePlanGate();

  const dateParams = useMemo(() => getDateRange(dateRange), [dateRange]);

  const { data: analytics, isLoading } = useQuery<AnalyticsSummary>({
    queryKey: ["analytics", "card", cardId, dateRange],
    queryFn: () =>
      apiCall(
        api.get(`/analytics/cards/${cardId}`, {
          params: dateParams,
        }),
      ),
  });

  const handleExportCSV = async () => {
    if (!isPro) {
      promptUpgrade("Export card analytics as CSV");
      return;
    }
    try {
      const response = await api.get(`/analytics/cards/${cardId}/export`, {
        params: dateParams,
        responseType: "blob",
      });
      const blob = new Blob([response.data], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `analytics-${cardId}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success("CSV exported");
    } catch {
      toast.error("Failed to export CSV");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/dashboard/analytics")}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Card Analytics
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Detailed analytics for this card
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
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
          <Button variant="outline" onClick={handleExportCSV}>
            {!isPro && <Lock className="mr-2 h-3.5 w-3.5" />}
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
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
              <CardTitle className="text-sm font-medium">Views</CardTitle>
              <Eye className="h-4 w-4 text-violet-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics?.totalViews.toLocaleString() ?? 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clicks</CardTitle>
              <MousePointerClick className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics?.totalClicks.toLocaleString() ?? 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Scans</CardTitle>
              <Scan className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics?.totalScans.toLocaleString() ?? 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Unique Visitors
              </CardTitle>
              <Users className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics?.uniqueVisitors.toLocaleString() ?? 0}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Views Over Time */}
      <Card>
        <CardHeader>
          <CardTitle>Views Over Time</CardTitle>
          <CardDescription>Daily page views for this card</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-72 w-full" />
          ) : analytics?.viewsByDay && analytics.viewsByDay.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.viewsByDay}>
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
              No view data yet
            </div>
          )}
        </CardContent>
      </Card>

      {/* Clicks by Type + Top Countries  */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Clicks by Type */}
        <Card>
          <CardHeader>
            <CardTitle>Clicks by Type</CardTitle>
            <CardDescription>
              What visitors are interacting with
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-60 w-full" />
            ) : analytics?.clicksByType && analytics.clicksByType.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart
                  data={analytics.clicksByType.map((c) => ({
                    ...c,
                    label: CLICK_TYPE_LABELS[c.type] || c.type,
                  }))}
                  layout="vertical"
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border))"
                  />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis
                    dataKey="label"
                    type="category"
                    width={100}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="count"
                    fill="#3b82f6"
                    radius={[0, 4, 4, 0]}
                    name="Clicks"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-60 text-zinc-400">
                No click data yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Countries */}
        <Card>
          <CardHeader>
            <CardTitle>Top Countries</CardTitle>
            <CardDescription>Where your visitors are from</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-60 w-full" />
            ) : analytics?.topCountries && analytics.topCountries.length > 0 ? (
              <div className="space-y-4">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={analytics.topCountries}
                      dataKey="count"
                      nameKey="country"
                      cx="50%"
                      cy="50%"
                      outerRadius={70}
                      label={({ name }: { name?: string }) => name || ""}
                    >
                      {analytics.topCountries.map((_, i) => (
                        <Cell
                          key={i}
                          fill={COUNTRY_COLORS[i % COUNTRY_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {analytics.topCountries.map((c, i) => (
                    <div
                      key={c.country}
                      className="flex items-center justify-between text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{
                            backgroundColor:
                              COUNTRY_COLORS[i % COUNTRY_COLORS.length],
                          }}
                        />
                        <Globe className="h-3.5 w-3.5 text-zinc-400" />
                        <span>{c.country || "Unknown"}</span>
                      </div>
                      <span className="font-medium">{c.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-60 text-zinc-400">
                No geo data yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Events */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Events</CardTitle>
          <CardDescription>Latest visitor activity</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : analytics?.recentEvents && analytics.recentEvents.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-zinc-50 dark:bg-zinc-800/50">
                  <tr>
                    <th className="text-left px-4 py-2 font-medium text-zinc-500">
                      Event
                    </th>
                    <th className="text-left px-4 py-2 font-medium text-zinc-500">
                      Location
                    </th>
                    <th className="text-right px-4 py-2 font-medium text-zinc-500">
                      Time
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {analytics.recentEvents.map((event) => (
                    <tr key={event.id}>
                      <td className="px-4 py-2">
                        <Badge variant="secondary" className="text-xs">
                          {event.eventType.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-4 py-2 text-zinc-500">
                        {[event.city, event.country]
                          .filter(Boolean)
                          .join(", ") || "—"}
                      </td>
                      <td className="text-right px-4 py-2 text-zinc-500">
                        {new Date(event.createdAt).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex items-center justify-center h-40 text-zinc-400">
              No events recorded yet
            </div>
          )}
        </CardContent>
      </Card>

      {/* Back link */}
      <div className="flex justify-between">
        <Link href="/dashboard/analytics">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Overview
          </Button>
        </Link>
        <Link href={`/cards/${cardId}`}>
          <Button variant="outline">View Card Details</Button>
        </Link>
      </div>

      {/* Upgrade dialog */}
      <UpgradeDialog
        open={!!upgradeReason}
        reason={upgradeReason}
        onClose={closeUpgradeDialog}
      />
    </div>
  );
}
