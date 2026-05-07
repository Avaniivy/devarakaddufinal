import { useState } from "react";
import { Leaf, Search } from "lucide-react";
import { useListSpecies } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const statusColor: Record<string, string> = {
  "Endangered": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  "Vulnerable": "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  "Least Concern": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

export default function Species() {
  const [search, setSearch] = useState("");
  const [conservationStatus, setConservationStatus] = useState("");

  const { data: species, isLoading } = useListSpecies({
    search: search || undefined,
    conservationStatus: conservationStatus || undefined,
  });

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-10">
        <h1 className="text-4xl font-serif font-bold mb-2">Species Scanner</h1>
        <p className="text-muted-foreground text-lg">
          Explore plant and animal species documented across India's sacred groves.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            data-testid="input-species-search"
            placeholder="Search by common or scientific name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={conservationStatus} onValueChange={setConservationStatus}>
          <SelectTrigger data-testid="select-conservation-status" className="w-full sm:w-56">
            <SelectValue placeholder="Conservation status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="Endangered">Endangered</SelectItem>
            <SelectItem value="Vulnerable">Vulnerable</SelectItem>
            <SelectItem value="Least Concern">Least Concern</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="h-40 bg-muted rounded-t-lg" />
              <CardHeader><div className="h-5 bg-muted rounded w-1/2" /></CardHeader>
              <CardContent><div className="h-16 bg-muted rounded" /></CardContent>
            </Card>
          ))}
        </div>
      ) : species?.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Leaf className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg">No species found matching your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {species?.map((s) => (
            <Card key={s.id} data-testid={`card-species-${s.id}`} className="flex flex-col overflow-hidden hover-elevate transition-all">
              {s.imageUrl ? (
                <div className="h-44 w-full overflow-hidden">
                  <img src={s.imageUrl} alt={s.commonName} className="object-cover w-full h-full" />
                </div>
              ) : (
                <div className="h-44 w-full bg-secondary flex items-center justify-center">
                  <Leaf className="h-12 w-12 text-muted-foreground/30" />
                </div>
              )}
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start gap-2">
                  <CardTitle className="font-serif text-lg">{s.commonName}</CardTitle>
                  <span className={`px-2 py-0.5 text-xs rounded-full shrink-0 ${statusColor[s.conservationStatus] ?? "bg-gray-100 text-gray-800"}`}>
                    {s.conservationStatus}
                  </span>
                </div>
                <p className="text-xs italic text-muted-foreground">{s.scientificName}</p>
              </CardHeader>
              <CardContent className="flex-1 space-y-3">
                <p className="text-sm text-foreground/70 leading-relaxed">{s.description}</p>
                {s.medicinalUses && (
                  <div>
                    <Badge variant="outline" className="text-xs mb-1">Medicinal Uses</Badge>
                    <p className="text-xs text-muted-foreground">{s.medicinalUses}</p>
                  </div>
                )}
                {s.culturalSignificance && (
                  <div>
                    <Badge variant="outline" className="text-xs mb-1">Cultural Significance</Badge>
                    <p className="text-xs text-muted-foreground">{s.culturalSignificance}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
