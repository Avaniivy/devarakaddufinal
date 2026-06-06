import { Link } from "wouter";
import { useState } from "react";
import { AlertTriangle, Plus, ShieldCheck, ChevronRight } from "lucide-react";
import { useListAlerts, useUpdateAlert, getListAlertsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const statusColor: Record<string, string> = {
  reported: "bg-red-100 text-red-800",
  investigating: "bg-amber-100 text-amber-800",
  resolved: "bg-emerald-100 text-emerald-800",
};

const alertTypeLabels: Record<string, string> = {
  tree_cutting: "Tree Cutting",
  waste_dumping: "Waste Dumping",
  encroachment: "Encroachment",
  fire: "Fire",
  other: "Other",
};

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "reported", label: "Reported" },
  { value: "investigating", label: "Investigating" },
  { value: "resolved", label: "Resolved" },
];

export default function Alerts() {
  const [statusFilter, setStatusFilter] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: alerts, isLoading } = useListAlerts({
    status: statusFilter as "reported" | "investigating" | "resolved" | undefined || undefined,
  });

  const updateAlert = useUpdateAlert({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() });
        toast({ title: "Status updated" });
      },
    },
  });

  const handleStatusChange = (id: number, status: "reported" | "investigating" | "resolved") => {
    updateAlert.mutate({ id, data: { status } });
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="px-4 pt-5 pb-3 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-serif font-bold text-foreground">Conservation Alerts</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Track and respond to threats</p>
        </div>
        <Link
          href="/alerts/new"
          data-testid="button-report-alert"
          className="flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-semibold px-3 py-2 rounded-xl hover:bg-primary/90 transition-colors active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" />
          Report
        </Link>
      </div>

      {/* Status filter pills */}
      <div className="px-4 pb-3 flex gap-2 overflow-x-auto scrollbar-none">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            data-testid={f.value ? `filter-${f.value}` : "filter-all"}
            className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              statusFilter === f.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="px-4 space-y-3">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-muted animate-pulse" />
          ))
        ) : alerts?.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-muted-foreground gap-3">
            <ShieldCheck className="h-12 w-12 text-emerald-400" />
            <p className="text-sm font-medium text-emerald-700">The groves are safe.</p>
          </div>
        ) : (
          (Array.isArray(alerts) ? alerts : []).map((alert) => (
            <div
              key={alert.id}
              data-testid={`card-alert-${alert.id}`}
              className="bg-card border border-border/60 rounded-2xl overflow-hidden"
            >
              <div className="flex items-center gap-3 px-4 pt-3.5 pb-2">
                <div className="w-8 h-8 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {alertTypeLabels[alert.alertType] ?? alert.alertType}
                  </p>
                  {alert.groveName && (
                    <p className="text-[10px] text-muted-foreground">{alert.groveName}</p>
                  )}
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize shrink-0 ${statusColor[alert.status] ?? "bg-gray-100 text-gray-700"}`}>
                  {alert.status}
                </span>
              </div>
              <p className="px-4 pb-2 text-[11px] text-foreground/70 line-clamp-2 leading-relaxed">{alert.description}</p>
              <div className="px-4 pb-3 flex items-center justify-between gap-2 border-t border-border/50 pt-2.5">
                <p className="text-[10px] text-muted-foreground">
                  {new Date(alert.createdAt).toLocaleDateString()}
                  {alert.location && ` · ${alert.location}`}
                </p>
                <Select
                  value={alert.status}
                  onValueChange={(v) => handleStatusChange(alert.id, v as "reported" | "investigating" | "resolved")}
                >
                  <SelectTrigger data-testid={`select-alert-status-${alert.id}`} className="w-36 h-7 text-[11px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="reported">Reported</SelectItem>
                    <SelectItem value="investigating">Investigating</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
