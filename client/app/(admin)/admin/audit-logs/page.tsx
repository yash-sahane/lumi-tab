"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ScrollText, Loader2, Users, Settings, Shield } from "lucide-react";
import { api } from "@/lib/api";
import { AuditLog } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AuditLogsResponse {
  logs: AuditLog[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

const actionIcons: Record<string, React.ReactNode> = {
  impersonate: <Shield className="h-4 w-4 text-red-500" />,
  update_user: <Users className="h-4 w-4 text-blue-500" />,
  delete_user: <Users className="h-4 w-4 text-red-500" />,
  update_template: <Settings className="h-4 w-4 text-violet-500" />,
};

const actionColors: Record<string, string> = {
  impersonate: "bg-red-100 text-red-700",
  update_user: "bg-blue-100 text-blue-700",
  delete_user: "bg-red-100 text-red-700",
  update_template: "bg-violet-100 text-violet-700",
  fulfill_request: "bg-green-100 text-green-700",
};

function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function AdminAuditLogsPage() {
  const [action, setAction] = useState<string>("all");
  const [page, setPage] = useState(1);

  const params = new URLSearchParams({ page: String(page), limit: "30" });
  if (action !== "all") params.set("action", action);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-audit-logs", action, page],
    queryFn: async (): Promise<AuditLogsResponse> => {
      const res = await api.get(`/admin/audit-logs?${params.toString()}`);
      return { logs: res.data.data, meta: res.data.meta };
    },
  });

  const logs = data?.logs ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Audit Logs</h1>
        <p className="text-sm text-muted-foreground">
          Track administrative actions across the platform.
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <Select
          value={action}
          onValueChange={(v) => {
            setAction(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by action" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Actions</SelectItem>
            <SelectItem value="impersonate">Impersonate</SelectItem>
            <SelectItem value="update_user">Update User</SelectItem>
            <SelectItem value="delete_user">Delete User</SelectItem>
            <SelectItem value="update_template">Update Template</SelectItem>
            <SelectItem value="fulfill_request">Fulfill Request</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Logs */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : logs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <ScrollText className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="font-medium">No audit logs found</p>
            <p className="text-sm text-muted-foreground">
              Admin actions will be recorded here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className="px-4 py-3 text-left font-medium">Action</th>
                  <th className="px-4 py-3 text-left font-medium">Actor</th>
                  <th className="px-4 py-3 text-left font-medium">Target</th>
                  <th className="px-4 py-3 text-left font-medium">Entity</th>
                  <th className="px-4 py-3 text-left font-medium">IP</th>
                  <th className="px-4 py-3 text-left font-medium">When</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    className="transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {actionIcons[log.action] ?? (
                          <ScrollText className="h-4 w-4 text-muted-foreground" />
                        )}
                        <Badge
                          variant="secondary"
                          className={`text-xs ${actionColors[log.action] ?? ""}`}
                        >
                          {log.action}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium">
                        {log.actor.name || log.actor.email}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {log.target ? log.target.name || log.target.email : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-muted-foreground">
                        {log.entityType}
                        {log.entityId ? `: ${log.entityId.slice(0, 8)}…` : ""}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {log.ipAddress || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {relativeTime(log.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between border-t px-4 py-3">
              <p className="text-sm text-muted-foreground">
                Page {meta.page} of {meta.totalPages} ({meta.total} logs)
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
