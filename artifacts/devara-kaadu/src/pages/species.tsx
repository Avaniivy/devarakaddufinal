import { useState } from "react";
import { Leaf, Search } from "lucide-react";
import { useListSpecies } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const statusColor: Record<string, string> = {
  "Endangered": "bg-red-100 text-red-800",
  "Vulnerable": "bg-amber-100 text-amber-800",
  "Least Concern": "bg-emerald-100 text-emerald-800",
};

const STATUS_OPTIONS = ["Endangered", "Vulnerable", "Least Concern"];

export default function Species() {
  const [search, setSearch] = useState("");
  const [conservationStatus, setConservationStatus] = useState("");

  const { data: species, isLoading } = useListSpecies({
    search: search || undefined,
    conservationStatus: conservationStatus || undefined,
  });

  return (
    <div className="flex flex-col">
      <div className="px-4 pt-5 pb-3">
        <h1 className="text-xl font-serif font-bold text-foreground">Species Scanner</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Flora &amp; fauna of India's sacred groves</p>
      </div>

      {/* Search */}
      <div className="px-4 pb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            data-testid="input-species-search"
            placeholder="Search by name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm bg-muted border-0"
          />
        </div>
      </div>

      {/* Status filter pills */}
      <div className="px-4 pb-3 flex gap-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setConservationStatus("")}
          className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
            !conservationStatus ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
          }`}
        >
          All
        </button>
        {STATUS_OPTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setConservationStatus(conservationStatus === s ? "" : s)}
            className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              conservationStatus === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="px-4 space-y-3">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-muted animate-pulse" />
          ))
        ) : species?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <Leaf className="h-10 w-10 mx-auto mb-3 opacity-20" />
            <p className="text-sm">No species found.</p>
          </div>
        ) : (
          (Array.isArray(species) ? species : []).map((s) => (
            <div
              key={s.id}
              data-testid={`card-species-${s.id}`}
              className="flex gap-3 bg-card border border-border/60 rounded-2xl overflow-hidden"
            >
              {/* Thumbnail */}
              <div className="w-24 shrink-0 bg-muted relative overflow-hidden">
                {s.imageUrl ? (
                  <img src={s.imageUrl} alt={s.commonName} className="w-full h-full object-cover absolute inset-0" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Leaf className="h-8 w-8 text-muted-foreground/20" />
                  </div>
                )}
              </div>
              {/* Info */}
              <div className="flex-1 py-3 pr-3 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-serif font-semibold text-foreground leading-tight">{s.commonName}</p>
                  <span className={`shrink-0 text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${statusColor[s.conservationStatus] ?? "bg-gray-100 text-gray-700"}`}>
                    {s.conservationStatus}
                  </span>
                </div>
                <p className="text-[10px] italic text-muted-foreground mt-0.5">{s.scientificName}</p>
                <p className="text-[11px] text-foreground/60 mt-1.5 line-clamp-2 leading-relaxed">{s.description}</p>
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  {s.medicinalUses && (
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-1.5 py-0.5 rounded-full">Medicinal</span>
                  )}
                  {s.culturalSignificance && (
                    <span className="text-[9px] bg-amber-50 text-amber-700 border border-amber-100 px-1.5 py-0.5 rounded-full">Cultural</span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
