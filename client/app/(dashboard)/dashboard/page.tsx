"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Plus,
  CreditCard,
  BarChart3,
  Settings,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuthStore } from "@/stores";
import { api, apiCall } from "@/lib/api";

interface CardStats {
  total: number;
  published: number;
  draft: number;
  unpublished: number;
  totalViews: number;
  cardLimit: number;
}

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: stats } = useQuery<CardStats>({
    queryKey: ["cards", "stats"],
    queryFn: () => apiCall(api.get("/cards/stats")),
  });

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
          Welcome back, {user?.name || "User"}!
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 mt-2">
          Here's what's happening with your portfolio cards
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cards</CardTitle>
            <CreditCard className="h-4 w-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total ?? 0}</div>
            <p className="text-xs text-zinc-500 mt-1">
              {stats?.total ? `${stats.draft} draft` : "No cards created yet"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Published</CardTitle>
            <CreditCard className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.published ?? 0}</div>
            <p className="text-xs text-zinc-500 mt-1">Ready to share</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Views</CardTitle>
            <BarChart3 className="h-4 w-4 text-violet-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalViews ?? 0}</div>
            <p className="text-xs text-zinc-500 mt-1">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Plan</CardTitle>
            <Settings className="h-4 w-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {user?.planType || "BASIC"}
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              {user?.planType === "BASIC"
                ? "Upgrade for more features"
                : "All features unlocked"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Create Your First Card</CardTitle>
            <CardDescription>
              Get started by creating your first smart portfolio card
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/cards/new">
              <Button className="w-full" size="lg">
                <Plus className="mr-2 h-5 w-5" />
                Create New Card
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Browse Templates</CardTitle>
            <CardDescription>
              Choose from beautifully designed templates
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/templates">
              <Button variant="outline" className="w-full" size="lg">
                View Templates
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Getting Started Guide */}
      {user?.planType === "BASIC" && (
        <Card className="border-violet-200 dark:border-violet-900 bg-violet-50 dark:bg-violet-950">
          <CardHeader>
            <CardTitle>Upgrade to Pro</CardTitle>
            <CardDescription className="text-violet-700 dark:text-violet-300">
              Unlock advanced features and unlimited customization
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 mb-4 text-sm text-zinc-700 dark:text-zinc-300">
              <li className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-violet-600" />
                Unlimited portfolio items
              </li>
              <li className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-violet-600" />
                Custom colors and fonts
              </li>
              <li className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-violet-600" />
                Advanced analytics
              </li>
              <li className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-violet-600" />
                Priority support
              </li>
            </ul>
            <Link href="/dashboard/billing">
              <Button className="w-full">
                Upgrade Now
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
