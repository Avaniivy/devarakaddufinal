import { useRoute, Link } from "wouter";
import { ArrowLeft, MapPin, TreePine, Leaf, BookOpen, AlertTriangle, ShieldCheck } from "lucide-react";
import { useGetGrove, useListGroveSpecies, useListGroveLegends, useListGroveAlerts, getGetGroveQueryKey, getListGroveSpeciesQueryKey, getListGroveLegendsQueryKey, getListGroveAlertsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const statusColor: Record<string, string> = {
  "Well-preserved": "bg-green-100 text-green-800",
  "Threatened": "bg-amber-100 text-amber-800",
  "Critical": "bg-red-100 text-red-800",
};

const speciesStatusColor: Record<string, string> = {
  "Endangered": "bg-red-100 text-red-800",
  "Vulnerable": "bg-amber-100 text-amber-800",
  "Least Concern": "bg-green-100 text-green-800",
};

const alertStatusColor: Record<string, string> = {
  "reported": "bg-red-100 text-red-800",
  "investigating": "bg-amber-100 text-amber-800",
  "resolved": "bg-green-100 text-green-800",
};

export default function GroveDetail() {
  const [, params] = useRoute("/groves/:id");
  const id = parseInt(params?.id ?? "0", 10);

  const { data: grove, isLoading } = useGetGrove(id, { query: { enabled: !!id, queryKey: getGetGroveQueryKey(id) } });
  const { data: species } = useListGroveSpecies(id, { query: { enabled: !!id, queryKey: getListGroveSpeciesQueryKey(id) } });
  const { data: legends } = useListGroveLegends(id, { query: { enabled: !!id, queryKey: getListGroveLegendsQueryKey(id) } });
  const { data: alerts } = useListGroveAlerts(id, { query: { enabled: !!id, queryKey: getListGroveAlertsQueryKey(id) } });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-10">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-muted rounded" />
          <div className="h-64 bg-muted rounded-xl" />
          <div className="h-6 w-2/3 bg-muted rounded" />
          <div className="h-4 w-full bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (!grove) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <TreePine className="h-12 w-12 mx-auto mb-4 opacity-30" />
        <p className="text-muted-foreground text-lg">Grove not found.</p>
        <Button variant="link" asChild className="mt-4"><Link href="/groves">Back to directory</Link></Button>
      </div>
    );
  }

  const legendsList = Array.isArray(legends) ? legends : [];
  const traditionalLegends = legendsList.filter((l) => l.legendType === "traditional");
  const scientificLegends = legendsList.filter((l) => l.legendType === "scientific");

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl">
      <Button variant="ghost" asChild className="mb-6 -ml-2">
        <Link href="/groves" data-testid="link-back-to-groves">
          <ArrowLeft className="h-4 w-4 mr-2" />Back to Groves
        </Link>
      </Button>

      <div className="mb-8">
        {grove.imageUrl && (
          <div className="w-full h-64 rounded-xl overflow-hidden mb-6">
            <img src={grove.imageUrl} alt={grove.name} className="object-cover w-full h-full" />
          </div>
        )}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
          <div>
            <h1 className="text-4xl font-serif font-bold mb-2" data-testid="text-grove-name">{grove.name}</h1>
            <div className="flex flex-wrap items-center gap-3 text-muted-foreground">
              <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{grove.district}, {grove.state}</span>
              {grove.area && <span className="flex items-center gap-1.5"><Leaf className="h-4 w-4" />{grove.area}</span>}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge className="text-sm" variant="secondary">{grove.groveType}</Badge>
            <span className={`px-3 py-1 text-sm font-medium rounded-full ${statusColor[grove.conservationStatus] ?? "bg-gray-100 text-gray-800"}`}>
              {grove.conservationStatus}
            </span>
          </div>
        </div>
        {grove.deity && (
          <p className="text-sm text-muted-foreground mb-4 italic">Presiding deity: {grove.deity}</p>
        )}
        <p className="text-foreground/80 leading-relaxed text-base">{grove.description}</p>
      </div>

      <Tabs defaultValue="legends" data-testid="tabs-grove-detail">
        <TabsList className="mb-6">
          <TabsTrigger value="legends" data-testid="tab-legends">
            <BookOpen className="h-4 w-4 mr-2" />Myths & Legends
          </TabsTrigger>
          <TabsTrigger value="species" data-testid="tab-species">
            <Leaf className="h-4 w-4 mr-2" />Species ({species?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="alerts" data-testid="tab-alerts">
            <AlertTriangle className="h-4 w-4 mr-2" />Alerts ({alerts?.length ?? 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="legends">
          {legends?.length === 0 ? (
            <p className="text-muted-foreground text-center py-10">No legends documented yet.</p>
          ) : (
            <div className="space-y-8">
              {traditionalLegends.length > 0 && (
                <div>
                  <h3 className="text-lg font-serif font-semibold mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />Traditional Beliefs
                  </h3>
                  <div className="space-y-4">
                    {traditionalLegends.map((legend) => (
                      <Card key={legend.id} data-testid={`card-legend-${legend.id}`} className="border-amber-200/60 bg-amber-50/30 dark:bg-amber-950/10">
                        <CardHeader className="pb-2">
                          <CardTitle className="font-serif text-lg">{legend.title}</CardTitle>
                          {legend.deity && <p className="text-xs text-muted-foreground">Deity: {legend.deity}</p>}
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm leading-relaxed text-foreground/80 italic">"{legend.content}"</p>
                          {legend.source && <p className="text-xs text-muted-foreground mt-3">Source: {legend.source}</p>}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
              {scientificLegends.length > 0 && (
                <div>
                  <h3 className="text-lg font-serif font-semibold mb-4 flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" />Scientific Facts
                  </h3>
                  <div className="space-y-4">
                    {scientificLegends.map((legend) => (
                      <Card key={legend.id} data-testid={`card-science-${legend.id}`} className="border-primary/20 bg-primary/5">
                        <CardHeader className="pb-2">
                          <CardTitle className="font-serif text-lg">{legend.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm leading-relaxed text-foreground/80">{legend.content}</p>
                          {legend.source && <p className="text-xs text-muted-foreground mt-3">Source: {legend.source}</p>}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="species">
          {species?.length === 0 ? (
            <p className="text-muted-foreground text-center py-10">No species documented yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Array.isArray(species) ? species : []).map((s) => (
                <Card key={s.id} data-testid={`card-species-${s.id}`}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <CardTitle className="font-serif text-base">{s.commonName}</CardTitle>
                        <p className="text-xs italic text-muted-foreground">{s.scientificName}</p>
                      </div>
                      <span className={`px-2 py-0.5 text-xs rounded-full shrink-0 ${speciesStatusColor[s.conservationStatus] ?? "bg-gray-100 text-gray-800"}`}>
                        {s.conservationStatus}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-foreground/70 leading-relaxed mb-2">{s.description}</p>
                    {s.medicinalUses && <p className="text-xs text-muted-foreground"><span className="font-medium">Medicinal:</span> {s.medicinalUses}</p>}
                    {s.culturalSignificance && <p className="text-xs text-muted-foreground mt-1"><span className="font-medium">Cultural:</span> {s.culturalSignificance}</p>}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="alerts">
          {alerts?.length === 0 ? (
            <div className="text-center py-10">
              <ShieldCheck className="h-10 w-10 mx-auto mb-3 text-green-500" />
              <p className="text-muted-foreground">No alerts for this grove.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {(Array.isArray(alerts) ? alerts : []).map((alert) => (
                <Card key={alert.id} data-testid={`card-alert-${alert.id}`}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-center gap-2">
                      <CardTitle className="text-base capitalize">{alert.alertType.replace(/_/g, " ")}</CardTitle>
                      <span className={`px-2.5 py-0.5 text-xs rounded-full capitalize ${alertStatusColor[alert.status] ?? "bg-gray-100 text-gray-800"}`}>
                        {alert.status}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-foreground/80">{alert.description}</p>
                    {alert.location && <p className="text-xs text-muted-foreground mt-2">Location: {alert.location}</p>}
                    {alert.reportedBy && <p className="text-xs text-muted-foreground">Reported by: {alert.reportedBy}</p>}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
