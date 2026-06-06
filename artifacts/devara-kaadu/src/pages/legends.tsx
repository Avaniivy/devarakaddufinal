import { useState } from "react";
import { BookOpen, ShieldCheck, ScrollText } from "lucide-react";
import { useListLegends } from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Legends() {
  const [legendType, setLegendType] = useState<string>("");

  const { data: legends, isLoading } = useListLegends({
    legendType: legendType || undefined,
  });

  const legendsList = Array.isArray(legends) ? legends : [];
  const traditional = legendsList.filter((l) => l.legendType === "traditional");
  const scientific = legendsList.filter((l) => l.legendType === "scientific");

  return (
    <div className="flex flex-col">
      <div className="px-4 pt-5 pb-3">
        <h1 className="text-xl font-serif font-bold text-foreground">Myths &amp; Legends</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Ancient wisdom and ecological science</p>
      </div>

      <Tabs defaultValue="all" onValueChange={(v) => setLegendType(v === "all" ? "" : v)} className="flex flex-col flex-1">
        <TabsList className="mx-4 mb-4 grid grid-cols-3 h-9">
          <TabsTrigger value="all" data-testid="tab-all-legends" className="text-xs">All</TabsTrigger>
          <TabsTrigger value="traditional" data-testid="tab-traditional" className="text-xs">Traditional</TabsTrigger>
          <TabsTrigger value="scientific" data-testid="tab-scientific" className="text-xs">Scientific</TabsTrigger>
        </TabsList>

        {["all", "traditional", "scientific"].map((tab) => (
          <TabsContent key={tab} value={tab} className="px-4 space-y-3 mt-0">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-32 rounded-2xl bg-muted animate-pulse" />
              ))
            ) : (() => {
              const list = tab === "all" ? legends ?? [] : tab === "traditional" ? traditional : scientific;
              if (list.length === 0) {
                return (
                  <div className="text-center py-20 text-muted-foreground">
                    <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No entries found.</p>
                  </div>
                );
              }
              return list.map((legend) => {
                const isTraditional = legend.legendType === "traditional";
                return (
                  <div
                    key={legend.id}
                    data-testid={`card-legend-${legend.id}`}
                    className={`rounded-2xl p-4 border ${
                      isTraditional
                        ? "bg-amber-50/60 border-amber-100"
                        : "bg-primary/5 border-primary/15"
                    }`}
                  >
                    <div className="flex items-start gap-2 mb-2">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        isTraditional ? "bg-amber-200" : "bg-primary/20"
                      }`}>
                        {isTraditional
                          ? <BookOpen className="h-3 w-3 text-amber-700" />
                          : <ShieldCheck className="h-3 w-3 text-primary" />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-serif font-semibold text-foreground leading-snug">{legend.title}</p>
                        {legend.deity && (
                          <p className="text-[10px] text-muted-foreground mt-0.5">Deity: {legend.deity}</p>
                        )}
                      </div>
                    </div>
                    <p className={`text-[11px] leading-relaxed text-foreground/75 ${isTraditional ? "italic" : ""}`}>
                      {isTraditional ? `"${legend.content}"` : legend.content}
                    </p>
                    {legend.source && (
                      <p className="text-[10px] text-muted-foreground mt-2 pt-2 border-t border-border/50">
                        Source: {legend.source}
                      </p>
                    )}
                  </div>
                );
              });
            })()}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
