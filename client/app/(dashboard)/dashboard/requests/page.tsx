"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  ArrowRight,
  FileText,
  Filter,
} from "lucide-react";

import { api, apiCall } from "@/lib/api";
import { ProtectedRoute } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import type { CustomRequest, CustomRequestStatus } from "@/types";

const STATUS_CONFIG: Record<
  CustomRequestStatus,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
    icon: typeof Clock;
  }
> = {
  PENDING: { label: "Pending", variant: "secondary", icon: Clock },
  ACCEPTED: { label: "Accepted", variant: "default", icon: CheckCircle },
  IN_PROGRESS: { label: "In Progress", variant: "default", icon: Loader2 },
  COMPLETED: { label: "Completed", variant: "outline", icon: CheckCircle },
  REJECTED: { label: "Rejected", variant: "destructive", icon: XCircle },
};

function RequestsListContent() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: requests, isLoading } = useQuery<CustomRequest[]>({
    queryKey: ["requests", statusFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      return apiCall<CustomRequest[]>(
        api.get(`/requests?${params.toString()}`),
      );
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Custom Design Requests
          </h1>
          <p className="text-muted-foreground">
            Request a custom-designed card template from our team
          </p>
        </div>
        <Button onClick={() => router.push("/dashboard/requests/new")}>
          <Plus className="mr-2 h-4 w-4" />
          New Request
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-45">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Requests</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="ACCEPTED">Accepted</SelectItem>
            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Requests List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-lg" />
          ))}
        </div>
      ) : !requests || requests.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No requests yet</h3>
            <p className="text-muted-foreground text-center max-w-sm mb-6">
              Submit a custom design request and our team will create a unique
              card template tailored to your needs.
            </p>
            <Button onClick={() => router.push("/dashboard/requests/new")}>
              <Plus className="mr-2 h-4 w-4" />
              Submit Your First Request
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => {
            const statusConf = STATUS_CONFIG[request.status];
            const StatusIcon = statusConf.icon;
            return (
              <Link key={request.id} href={`/dashboard/requests/${request.id}`}>
                <Card className="hover:border-violet-300 dark:hover:border-violet-700 transition-colors cursor-pointer">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base font-medium truncate">
                          {request.description.length > 100
                            ? `${request.description.slice(0, 100)}...`
                            : request.description}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          Submitted{" "}
                          {new Date(request.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            },
                          )}
                          {request.budget && ` · Budget: ${request.budget}`}
                          {request.desiredDueDate &&
                            ` · Due: ${new Date(request.desiredDueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Badge variant={statusConf.variant}>
                          <StatusIcon
                            className={`mr-1 h-3 w-3 ${request.status === "IN_PROGRESS" ? "animate-spin" : ""}`}
                          />
                          {statusConf.label}
                        </Badge>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                  </CardHeader>
                  {(request.attachments && request.attachments.length > 0) ||
                  request.adminNotes ? (
                    <CardContent className="pt-0">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        {request.attachments &&
                          request.attachments.length > 0 && (
                            <span>
                              {request.attachments.length} attachment
                              {request.attachments.length > 1 ? "s" : ""}
                            </span>
                          )}
                        {request.adminNotes && (
                          <span className="text-violet-600 dark:text-violet-400">
                            Admin responded
                          </span>
                        )}
                        {request.completedAt && (
                          <span>
                            Completed{" "}
                            {new Date(request.completedAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  ) : null}
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function RequestsPage() {
  return (
    <ProtectedRoute>
      <RequestsListContent />
    </ProtectedRoute>
  );
}
