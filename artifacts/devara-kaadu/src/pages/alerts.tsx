import { Link } from "wouter";
import { useState } from "react";
import { AlertTriangle, Plus, ShieldCheck } from "lucide-react";
import { useListAlerts, useUpdateAlert, getListAlertsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const statusColor: Record<string, string> = {
  reported: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  investigating: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  resolved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

const alertTypeLabels: Record<string, string> = {
  tree_cutting: "Tree Cutting",
  waste_dumping: "Waste Dumping",
  encroachment: "Encroachment",
  fire: "Fire",
  other: "Other",
};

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
        toast({ title: "Alert status updated" });
      },
    },
  });

  const handleStatusChange = (id: number, status: "reported" | "investigating" | "resolved") => {
    updateAlert.mutate({ id, data: { status } });
  };

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-start justify-between gap-4 mb-10">
        <div>
          <h1 className="text-4xl font-serif font-bold mb-2">Conservation Alerts</h1>
          <p className="text-muted-foreground text-lg">
            Track and respond to environmental threats reported by communities.
          </p>
        </div>
        <Button asChild data-testid="button-report-alert">
          <Link href="/alerts/new">
            <Plus className="h-4 w-4 mr-2" />Report Alert
          </Link>
        </Button>
      </div>

      <div className="flex gap-3 mb-8">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger data-testid="select-alert-status" className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="reported">Reported</SelectItem>
            <SelectItem value="investigating">Investigating</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
        {statusFilter && (
          <Button variant="ghost" onClick={() => setStatusFilter("")} data-testid="button-clear-status">
            Clear
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader><div className="h-5 bg-muted rounded w-1/3" /></CardHeader>
              <CardContent><div className="h-16 bg-muted rounded" /></CardContent>
            </Card>
          ))}
        </div>
      ) : alerts?.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <ShieldCheck className="h-12 w-12 mx-auto mb-4 text-green-500 opacity-70" />
          <p className="text-lg">No alerts found. The groves are safe.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {alerts?.map((alert) => (
            <Card key={alert.id} data-testid={`card-alert-${alert.id}`} className="transition-all">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="h-5 w-5 text-destructive shrink-0" />
                    <div>
                      <CardTitle className="text-base">
                        {alertTypeLabels[alert.alertType] ?? alert.alertType}
                      </CardTitle>
                      {alert.groveName && (
                        <p className="text-xs text-muted-foreground">{alert.groveName}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 text-xs rounded-full capitalize font-medium ${statusColor[alert.status] ?? "bg-gray-100 text-gray-800"}`}>
                      {alert.status}
                    </span>
                    <Select
                      value={alert.status}
                      onValueChange={(v) => handleStatusChange(alert.id, v as "reported" | "investigating" | "resolved")}
                    >
                      <SelectTrigger data-testid={`select-alert-status-${alert.id}`} className="w-40 h-8 text-xs">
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
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground/80 mb-3">{alert.description}</p>
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
                  {alert.location && <span>Location: {alert.location}</span>}
                  {alert.reportedBy && <span>Reported by: {alert.reportedBy}</span>}
                  <span>Filed: {new Date(alert.createdAt).toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
