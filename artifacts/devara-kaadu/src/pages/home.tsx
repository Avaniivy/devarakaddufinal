import { Link } from "wouter";
import { TreePine, AlertTriangle, ShieldCheck, MapPin, Plus, ChevronRight, Bell } from "lucide-react";
import { useGetGrovesSummary, useGetAlertStats, useListGroves, useListAlerts } from "@workspace/api-client-react";
import { useAuth } from "@/context/auth";

const statusColor: Record<string, string> = {
  "Well-preserved": "bg-emerald-100 text-emerald-800",
  "Threatened": "bg-amber-100 text-amber-800",
  "Critical": "bg-red-100 text-red-800",
};

const alertStatusColor: Record<string, string> = {
  reported: "bg-red-100 text-red-700",
  investigating: "bg-amber-100 text-amber-700",
  resolved: "bg-green-100 text-green-700",
};

const alertTypeLabels: Record<string, string> = {
  tree_cutting: "Tree Cutting",
  waste_dumping: "Waste Dumping",
  encroachment: "Encroachment",
  fire: "Fire",
  other: "Other",
};

export default function Home() {
  const { user } = useAuth();
  const { data: summary, isLoading: isLoadingSummary } = useGetGrovesSummary();
  const { data: alertStats, isLoading: isLoadingAlerts } = useGetAlertStats();
  const { data: groves, isLoading: isLoadingGroves } = useListGroves({});
  const { data: recentAlerts, isLoading: isLoadingRecentAlerts } = useListAlerts({ status: "reported" });

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="flex flex-col">
      {/* Hero Strip */}
      <div
        className="relative px-4 pt-6 pb-8"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />
        <div className="relative z-10">
          <p className="text-white/70 text-sm mb-0.5">
            {greeting()}{user ? `, ${user.displayName ?? user.username}` : ""}
          </p>
          <h1 className="text-white text-2xl font-serif font-bold mb-5">
            Sacred Grove Sentinel
          </h1>

          {/* Stat Pills */}
          <div className="flex gap-2.5">
            <div className="flex-1 bg-white/15 backdrop-blur rounded-xl px-3 py-2.5 border border-white/20">
              <p className="text-white/60 text-[10px] uppercase tracking-wide mb-0.5">Groves</p>
              {isLoadingSummary ? (
                <div className="h-6 w-8 bg-white/20 rounded animate-pulse" />
              ) : (
                <p className="text-white text-xl font-bold leading-none">{summary?.total ?? 0}</p>
              )}
            </div>
            <div className="flex-1 bg-white/15 backdrop-blur rounded-xl px-3 py-2.5 border border-white/20">
              <p className="text-white/60 text-[10px] uppercase tracking-wide mb-0.5">Alerts</p>
              {isLoadingAlerts ? (
                <div className="h-6 w-8 bg-white/20 rounded animate-pulse" />
              ) : (
                <p className="text-white text-xl font-bold leading-none">{alertStats?.reported ?? 0}</p>
              )}
            </div>
            <div className="flex-1 bg-white/15 backdrop-blur rounded-xl px-3 py-2.5 border border-white/20">
              <p className="text-white/60 text-[10px] uppercase tracking-wide mb-0.5">Safe</p>
              {isLoadingSummary ? (
                <div className="h-6 w-8 bg-white/20 rounded animate-pulse" />
              ) : (
                <p className="text-white text-xl font-bold leading-none">
                  {summary?.byStatus?.find(s => s.conservationStatus === "Well-preserved")?.count ?? 0}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6 px-4 pt-5">
        {/* Quick Actions */}
        <section>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/alerts/new" className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-xl px-4 py-3.5 hover:bg-red-100 transition-colors active:scale-95">
              <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <Plus className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-red-900">Report Alert</p>
                <p className="text-xs text-red-600">Flag a threat</p>
              </div>
            </Link>
            <Link href="/species" className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3.5 hover:bg-emerald-100 transition-colors active:scale-95">
              <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                <TreePine className="h-5 w-5 text-emerald-700" />
              </div>
              <div>
                <p className="text-sm font-semibold text-emerald-900">Species</p>
                <p className="text-xs text-emerald-600">Browse flora & fauna</p>
              </div>
            </Link>
          </div>
        </section>

        {/* Sanctuaries Horizontal Scroll */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sanctuaries</h2>
            <Link href="/groves" className="flex items-center gap-0.5 text-xs text-primary font-medium">
              View all <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-none">
            {isLoadingGroves
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="shrink-0 w-40 h-52 bg-muted rounded-2xl animate-pulse" />
                ))
              : (Array.isArray(groves) ? groves : []).map((grove) => (
                  <Link
                    key={grove.id}
                    href={`/groves/${grove.id}`}
                    className="shrink-0 w-40 rounded-2xl overflow-hidden bg-card border border-border/60 flex flex-col active:scale-95 transition-transform"
                  >
                    <div className="relative h-24 bg-muted overflow-hidden">
                      {grove.imageUrl ? (
                        <img src={grove.imageUrl} alt={grove.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <TreePine className="h-8 w-8 text-muted-foreground/30" />
                        </div>
                      )}
                      <div className="absolute top-1.5 right-1.5">
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${statusColor[grove.conservationStatus] ?? "bg-gray-100 text-gray-700"}`}>
                          {grove.conservationStatus}
                        </span>
                      </div>
                    </div>
                    <div className="p-2.5 flex-1">
                      <p className="text-xs font-serif font-semibold text-foreground leading-tight line-clamp-1">{grove.name}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-0.5">
                        <MapPin className="h-2.5 w-2.5" />{grove.district}
                      </p>
                      <span className="mt-1.5 inline-block text-[9px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full">{grove.groveType}</span>
                    </div>
                  </Link>
                ))
            }
          </div>
        </section>

        {/* Recent Alerts */}
        <section className="pb-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active Alerts</h2>
            <Link href="/alerts" className="flex items-center gap-0.5 text-xs text-primary font-medium">
              View all <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {isLoadingRecentAlerts ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />
              ))}
            </div>
          ) : recentAlerts?.length === 0 ? (
            <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-4">
              <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
              <p className="text-sm text-emerald-800 font-medium">No active alerts — the groves are safe.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {(Array.isArray(recentAlerts) ? recentAlerts : []).slice(0, 4).map((alert) => (
                <Link
                  key={alert.id}
                  href="/alerts"
                  className="flex items-center gap-3 bg-card border border-border/60 rounded-xl px-4 py-3 hover:bg-muted/30 transition-colors active:scale-[0.98]"
                >
                  <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {alertTypeLabels[alert.alertType] ?? alert.alertType}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {alert.groveName ?? "Unknown grove"} · {new Date(alert.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 ${alertStatusColor[alert.status] ?? "bg-gray-100 text-gray-700"}`}>
                    {alert.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
