"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Paperclip,
  ExternalLink,
  Calendar,
  DollarSign,
  StickyNote,
  MessageSquare,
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
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import type { CustomRequest, CustomRequestStatus } from "@/types";

const STATUS_CONFIG: Record<
  CustomRequestStatus,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
    icon: typeof Clock;
    color: string;
  }
> = {
  PENDING: {
    label: "Pending Review",
    variant: "secondary",
    icon: Clock,
    color: "text-amber-500",
  },
  ACCEPTED: {
    label: "Accepted",
    variant: "default",
    icon: CheckCircle,
    color: "text-blue-500",
  },
  IN_PROGRESS: {
    label: "In Progress",
    variant: "default",
    icon: Loader2,
    color: "text-violet-500",
  },
  COMPLETED: {
    label: "Completed",
    variant: "outline",
    icon: CheckCircle,
    color: "text-green-500",
  },
  REJECTED: {
    label: "Rejected",
    variant: "destructive",
    icon: XCircle,
    color: "text-red-500",
  },
};

// Status step ordering for the tracker
const STATUS_STEPS: CustomRequestStatus[] = [
  "PENDING",
  "ACCEPTED",
  "IN_PROGRESS",
  "COMPLETED",
];

function getStepIndex(status: CustomRequestStatus): number {
  if (status === "REJECTED") return -1; // special case
  return STATUS_STEPS.indexOf(status);
}

function RequestDetailContent() {
  const params = useParams();
  const router = useRouter();
  const requestId = params.id as string;

  const {
    data: request,
    isLoading,
    error,
  } = useQuery<CustomRequest>({
    queryKey: ["request", requestId],
    queryFn: () => apiCall<CustomRequest>(api.get(`/requests/${requestId}`)),
    enabled: !!requestId,
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full rounded-lg" />
        <Skeleton className="h-48 w-full rounded-lg" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <XCircle className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Request not found</h3>
            <p className="text-muted-foreground mb-4">
              The request you&apos;re looking for doesn&apos;t exist or you
              don&apos;t have access to it.
            </p>
            <Button onClick={() => router.push("/dashboard/requests")}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Requests
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusConf = STATUS_CONFIG[request.status];
  const StatusIcon = statusConf.icon;
  const currentStepIndex = getStepIndex(request.status);
  const isRejected = request.status === "REJECTED";

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/dashboard/requests")}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">Request Details</h1>
          <p className="text-muted-foreground">
            Submitted{" "}
            {new Date(request.createdAt).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
        <Badge variant={statusConf.variant} className="text-sm px-3 py-1">
          <StatusIcon
            className={`mr-1.5 h-3.5 w-3.5 ${request.status === "IN_PROGRESS" ? "animate-spin" : ""}`}
          />
          {statusConf.label}
        </Badge>
      </div>

      {/* Status Tracker */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Status Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          {isRejected ? (
            <div className="flex items-center gap-3 rounded-lg bg-red-50 dark:bg-red-950/20 p-4">
              <XCircle className="h-5 w-5 text-red-500 shrink-0" />
              <div>
                <p className="font-medium text-red-700 dark:text-red-400">
                  Request Rejected
                </p>
                {request.adminNotes && (
                  <p className="text-sm text-red-600/80 dark:text-red-400/80 mt-1">
                    {request.adminNotes}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              {STATUS_STEPS.map((step, index) => {
                const stepConf = STATUS_CONFIG[step];
                const StepIcon = stepConf.icon;
                const isActive = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;

                return (
                  <div
                    key={step}
                    className="flex items-center flex-1 last:flex-none"
                  >
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                          isActive
                            ? isCurrent
                              ? "border-violet-500 bg-violet-500 text-white"
                              : "border-green-500 bg-green-500 text-white"
                            : "border-zinc-300 dark:border-zinc-600 text-zinc-400"
                        }`}
                      >
                        {isActive && !isCurrent ? (
                          <CheckCircle className="h-5 w-5" />
                        ) : (
                          <StepIcon
                            className={`h-5 w-5 ${isCurrent && step === "IN_PROGRESS" ? "animate-spin" : ""}`}
                          />
                        )}
                      </div>
                      <span
                        className={`text-xs mt-2 font-medium ${
                          isActive ? "text-foreground" : "text-muted-foreground"
                        }`}
                      >
                        {stepConf.label}
                      </span>
                    </div>
                    {index < STATUS_STEPS.length - 1 && (
                      <div
                        className={`flex-1 h-0.5 mx-3 -mt-5 ${
                          index < currentStepIndex
                            ? "bg-green-500"
                            : "bg-zinc-200 dark:bg-zinc-700"
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Request Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Request Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Description */}
          <div>
            <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
              <StickyNote className="h-4 w-4 text-muted-foreground" />
              Description
            </h4>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
              {request.description}
            </p>
          </div>

          {/* Metadata row */}
          <div className="grid gap-4 sm:grid-cols-2">
            {request.budget && (
              <div className="flex items-start gap-3">
                <DollarSign className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Budget</p>
                  <p className="text-sm text-muted-foreground">
                    {request.budget}
                  </p>
                </div>
              </div>
            )}
            {request.desiredDueDate && (
              <div className="flex items-start gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Desired Due Date</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(request.desiredDueDate).toLocaleDateString(
                      "en-US",
                      { month: "long", day: "numeric", year: "numeric" },
                    )}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          {request.notes && (
            <>
              <Separator />
              <div>
                <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  Additional Notes
                </h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {request.notes}
                </p>
              </div>
            </>
          )}

          {/* Attachments */}
          {request.attachments && request.attachments.length > 0 && (
            <>
              <Separator />
              <div>
                <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <Paperclip className="h-4 w-4 text-muted-foreground" />
                  Attachments ({request.attachments.length})
                </h4>
                <div className="space-y-2">
                  {request.attachments.map((attachment, index) => (
                    <a
                      key={index}
                      href={attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-md border p-3 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
                    >
                      <Paperclip className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="text-sm flex-1 truncate">
                        {attachment.filename}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                    </a>
                  ))}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Admin Notes (if any) */}
      {request.adminNotes && !isRejected && (
        <Card className="border-violet-200 dark:border-violet-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-violet-500" />
              Response from Admin
            </CardTitle>
            <CardDescription>
              Last updated{" "}
              {new Date(request.updatedAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{request.adminNotes}</p>
          </CardContent>
        </Card>
      )}

      {/* Delivered Template */}
      {request.deliveredTemplateId && request.status === "COMPLETED" && (
        <Card className="border-green-200 dark:border-green-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Template Delivered
            </CardTitle>
            <CardDescription>
              Your custom template has been created and is ready to use
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => router.push("/cards/new")}>
              Use Template to Create Card
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function RequestDetailPage() {
  return (
    <ProtectedRoute>
      <RequestDetailContent />
    </ProtectedRoute>
  );
}
