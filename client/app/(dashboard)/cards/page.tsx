"use client";

import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CardsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              My Cards
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400 mt-2">
              Manage your portfolio cards
            </p>
          </div>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create Card
          </Button>
        </div>

        {/* Empty State */}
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
            <Button size="lg">
              <Plus className="mr-2 h-5 w-5" />
              Create Your First Card
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
