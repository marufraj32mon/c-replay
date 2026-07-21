"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogCloseButton,
} from "@/components/ui/dialog";
import {
  ScrollText,
  Trash2,
  Eye,
  RefreshCw,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import type { WebhookLog } from "@/types";

function EventTypeBadge({ type }: { type: string }) {
  switch (type) {
    case "verification":
      return <Badge variant="outline">Verification</Badge>;
    case "comment_added":
      return <Badge variant="default">Comment</Badge>;
    case "reply_sent":
      return <Badge variant="success">Reply Sent</Badge>;
    case "reply_failed":
      return <Badge variant="destructive">Reply Failed</Badge>;
    case "error":
      return <Badge variant="destructive">Error</Badge>;
    default:
      return <Badge variant="secondary">{type}</Badge>;
  }
}

function StatusCodeBadge({ code }: { code: number | null }) {
  if (code === null) return <span className="text-muted-foreground">—</span>;
  if (code >= 200 && code < 300)
    return (
      <Badge variant="success" className="font-mono">
        {code}
      </Badge>
    );
  return (
    <Badge variant="destructive" className="font-mono">
      {code}
    </Badge>
  );
}

export default function LogsPage() {
  const [logs, setLogs] = useState<WebhookLog[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [eventType, setEventType] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<WebhookLog | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
        type: eventType,
      });
      const res = await fetch(`/api/logs?${params}`);
      const data = await res.json();
      setLogs(data.logs || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      toast.error("Failed to load logs");
    } finally {
      setLoading(false);
    }
  }, [page, eventType]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  async function handleDelete(id: string) {
    setDeleting(id);
    try {
      const res = await fetch(`/api/logs?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("Log deleted");
        fetchLogs();
      } else {
        toast.error(data.error || "Failed to delete");
      }
    } catch {
      toast.error("Failed to delete");
    } finally {
      setDeleting(null);
    }
  }

  function formatPayload(payload: unknown): string {
    try {
      return JSON.stringify(payload, null, 2);
    } catch {
      return String(payload);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Webhook & Reply Logs</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Debug webhook events and AI reply activity
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchLogs} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Select
              options={[
                { value: "all", label: "All Events" },
                { value: "verification", label: "Verification" },
                { value: "comment_added", label: "Comments" },
                { value: "reply_sent", label: "Replies Sent" },
                { value: "reply_failed", label: "Replies Failed" },
                { value: "error", label: "Errors" },
              ]}
              value={eventType}
              onChange={(e) => {
                setEventType(e.target.value);
                setPage(1);
              }}
              className="w-full sm:w-48"
            />
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ScrollText className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No logs found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead className="hidden md:table-cell">IP</TableHead>
                  <TableHead className="hidden sm:table-cell">Status</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <EventTypeBadge type={log.event_type} />
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground text-sm font-mono">
                      {log.ip_address || "—"}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <StatusCodeBadge code={log.status_code} />
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setSelectedLog(log)}
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => handleDelete(log.id)}
                          disabled={deleting === log.id}
                          title="Delete"
                        >
                          {deleting === log.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Log Detail Dialog */}
      <Dialog
        open={!!selectedLog}
        onOpenChange={(open) => !open && setSelectedLog(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogCloseButton onClose={() => setSelectedLog(null)} />
          <DialogHeader>
            <DialogTitle>Log Details</DialogTitle>
          </DialogHeader>
          {selectedLog && (
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Event Type:</span>{" "}
                  <EventTypeBadge type={selectedLog.event_type} />
                </div>
                <div>
                  <span className="text-muted-foreground">Status Code:</span>{" "}
                  <StatusCodeBadge code={selectedLog.status_code} />
                </div>
                <div>
                  <span className="text-muted-foreground">IP Address:</span>{" "}
                  {selectedLog.ip_address || "—"}
                </div>
                <div>
                  <span className="text-muted-foreground">Time:</span>{" "}
                  {new Date(selectedLog.created_at).toLocaleString()}
                </div>
              </div>

              {selectedLog.user_agent && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    User Agent
                  </p>
                  <p className="text-xs bg-muted rounded-lg p-3 break-all font-mono">
                    {selectedLog.user_agent}
                  </p>
                </div>
              )}

              {selectedLog.payload && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Payload</p>
                  <pre className="text-xs bg-muted rounded-lg p-3 overflow-auto max-h-[400px] font-mono whitespace-pre-wrap">
                    {formatPayload(selectedLog.payload)}
                  </pre>
                </div>
              )}

              {selectedLog.response_text && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Response</p>
                  <pre className="text-xs bg-muted rounded-lg p-3 overflow-auto max-h-[200px] font-mono whitespace-pre-wrap">
                    {selectedLog.response_text}
                  </pre>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}