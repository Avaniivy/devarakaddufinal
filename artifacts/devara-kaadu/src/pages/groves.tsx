import { useState } from "react";
import { Link } from "wouter";
import { TreePine, MapPin, Search, Filter } from "lucide-react";
import { useListGroves } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const GROVE_TYPES = ["Kaavu", "Bana", "Devarakadu", "Oran", "Sarna"];
const STATES = ["Kerala", "Karnataka", "Rajasthan", "Jharkhand", "Tamil Nadu", "Maharashtra"];

const statusColor: Record<string, string> = {
  "Well-preserved": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  "Threatened": "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  "Critical": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

export default function Groves() {
  const [search, setSearch] = useState("");
  const [groveType, setGroveType] = useState("");
  const [state, setState] = useState("");

  const { data: groves, isLoading } = useListGroves({
    search: search || undefined,
    groveType: groveType || undefined,
    state: state || undefined,
  });

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-10">
        <h1 className="text-4xl font-serif font-bold mb-2">Sacred Groves Directory</h1>
        <p className="text-muted-foreground text-lg">
          Browse and search documented sacred forest sanctuaries across India.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            data-testid="input-grove-search"
            placeholder="Search by name, district, or deity..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={groveType} onValueChange={setGroveType}>
          <SelectTrigger data-testid="select-grove-type" className="w-full sm:w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Grove type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {GROVE_TYPES.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={state} onValueChange={setState}>
          <SelectTrigger data-testid="select-grove-state" className="w-full sm:w-48">
            <SelectValue placeholder="State" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All states</SelectItem>
            {STATES.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {(search || groveType || state) && (
          <Button variant="ghost" onClick={() => { setSearch(""); setGroveType(""); setState(""); }} data-testid="button-clear-filters">
            Clear
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="h-48 bg-muted rounded-t-lg" />
              <CardHeader><div className="h-6 bg-muted rounded w-2/3 mb-2" /><div className="h-4 bg-muted rounded w-1/2" /></CardHeader>
              <CardContent><div className="h-16 bg-muted rounded" /></CardContent>
            </Card>
          ))}
        </div>
      ) : groves?.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <TreePine className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg">No groves found matching your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groves?.map((grove) => (
            <Card key={grove.id} data-testid={`card-grove-${grove.id}`} className="overflow-hidden hover-elevate transition-all group flex flex-col">
              <div className="aspect-video w-full bg-muted relative overflow-hidden">
                {grove.imageUrl ? (
                  <img src={grove.imageUrl} alt={grove.name} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-secondary">
                    <TreePine className="h-14 w-14 text-muted-foreground/30" />
                  </div>
                )}
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="px-2.5 py-1 text-xs font-medium bg-background/90 backdrop-blur rounded shadow-sm">
                    {grove.groveType}
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <span className={`px-2.5 py-1 text-xs font-medium rounded shadow-sm ${statusColor[grove.conservationStatus] ?? "bg-gray-100 text-gray-800"}`}>
                    {grove.conservationStatus}
                  </span>
                </div>
              </div>
              <CardHeader className="pb-2">
                <CardTitle className="font-serif text-xl">{grove.name}</CardTitle>
                <CardDescription className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {grove.district}, {grove.state}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 pb-4">
                <p className="text-muted-foreground text-sm line-clamp-3 mb-3">{grove.description}</p>
                {grove.deity && (
                  <Badge variant="secondary" className="text-xs">Deity: {grove.deity}</Badge>
                )}
              </CardContent>
              <div className="px-6 pb-6">
                <Button variant="outline" className="w-full" asChild>
                  <Link href={`/groves/${grove.id}`} data-testid={`link-grove-detail-${grove.id}`}>Explore Sanctuary</Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
