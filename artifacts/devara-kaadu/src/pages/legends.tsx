import { useState } from "react";
import { BookOpen, ShieldCheck, ScrollText } from "lucide-react";
import { useListLegends } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Legends() {
  const [legendType, setLegendType] = useState<string>("");

  const { data: legends, isLoading } = useListLegends({
    legendType: legendType || undefined,
  });

  const traditional = legends?.filter((l) => l.legendType === "traditional") ?? [];
  const scientific = legends?.filter((l) => l.legendType === "scientific") ?? [];

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-10">
        <h1 className="text-4xl font-serif font-bold mb-2">Myths & Legends</h1>
        <p className="text-muted-foreground text-lg">
          Traditional beliefs and scientific discoveries from India's sacred groves — two lenses on the same ancient truth.
        </p>
      </div>

      <Tabs defaultValue="all" onValueChange={(v) => setLegendType(v === "all" ? "" : v)}>
        <TabsList className="mb-8">
          <TabsTrigger value="all" data-testid="tab-all-legends">
            <ScrollText className="h-4 w-4 mr-2" />All Entries
          </TabsTrigger>
          <TabsTrigger value="traditional" data-testid="tab-traditional">
            <BookOpen className="h-4 w-4 mr-2" />Traditional Beliefs
          </TabsTrigger>
          <TabsTrigger value="scientific" data-testid="tab-scientific">
            <ShieldCheck className="h-4 w-4 mr-2" />Scientific Facts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          {isLoading ? (
            <LegendsSkeleton />
          ) : legends?.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="space-y-10">
              {traditional.length > 0 && (
                <section>
                  <h2 className="text-2xl font-serif font-bold mb-6 flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />Traditional Beliefs
                  </h2>
                  <LegendsList legends={traditional} type="traditional" />
                </section>
              )}
              {scientific.length > 0 && (
                <section>
                  <h2 className="text-2xl font-serif font-bold mb-6 flex items-center gap-3">
                    <ShieldCheck className="h-5 w-5 text-primary" />Scientific Facts
                  </h2>
                  <LegendsList legends={scientific} type="scientific" />
                </section>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="traditional">
          {isLoading ? <LegendsSkeleton /> : traditional.length === 0 ? <EmptyState /> : (
            <LegendsList legends={traditional} type="traditional" />
          )}
        </TabsContent>

        <TabsContent value="scientific">
          {isLoading ? <LegendsSkeleton /> : scientific.length === 0 ? <EmptyState /> : (
            <LegendsList legends={scientific} type="scientific" />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function LegendsList({ legends, type }: { legends: { id: number; title: string; content: string; deity?: string | null; source?: string | null; groveId: number }[]; type: string }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {legends.map((legend) => (
        <Card
          key={legend.id}
          data-testid={`card-legend-${legend.id}`}
          className={type === "traditional"
            ? "border-amber-200/60 bg-amber-50/30 dark:bg-amber-950/10"
            : "border-primary/20 bg-primary/5"
          }
        >
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-xl leading-snug">{legend.title}</CardTitle>
            {legend.deity && <p className="text-xs text-muted-foreground mt-1">Deity: {legend.deity}</p>}
          </CardHeader>
          <CardContent>
            <p className={`text-sm leading-relaxed text-foreground/80 ${type === "traditional" ? "italic" : ""}`}>
              {type === "traditional" ? `"${legend.content}"` : legend.content}
            </p>
            {legend.source && (
              <p className="text-xs text-muted-foreground mt-4 border-t pt-3">
                Source: {legend.source}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function LegendsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="animate-pulse">
          <CardHeader><div className="h-6 bg-muted rounded w-3/4" /></CardHeader>
          <CardContent><div className="space-y-2"><div className="h-4 bg-muted rounded" /><div className="h-4 bg-muted rounded w-5/6" /><div className="h-4 bg-muted rounded w-4/6" /></div></CardContent>
        </Card>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-20 text-muted-foreground">
      <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-30" />
      <p className="text-lg">No legends found.</p>
    </div>
  );
}
