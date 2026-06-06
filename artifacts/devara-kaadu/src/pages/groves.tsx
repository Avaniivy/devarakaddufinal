import { useState } from "react";
import { Link } from "wouter";
import { TreePine, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { useListGroves } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";

const GROVE_TYPES = ["Kaavu", "Bana", "Devarakadu", "Oran", "Sarna"];
const STATES = ["Kerala", "Karnataka", "Rajasthan", "Jharkhand", "Tamil Nadu", "Maharashtra"];

const statusColor: Record<string, string> = {
  "Well-preserved": "bg-emerald-100 text-emerald-800",
  "Threatened": "bg-amber-100 text-amber-800",
  "Critical": "bg-red-100 text-red-800",
};

export default function Groves() {
  const [search, setSearch] = useState("");
  const [groveType, setGroveType] = useState("");
  const [state, setState] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const { data: groves, isLoading } = useListGroves({
    search: search || undefined,
    groveType: groveType || undefined,
    state: state || undefined,
  });

  const hasFilters = groveType || state;

  return (
    <div className="flex flex-col">
      <div className="px-4 pt-5 pb-3">
        <h1 className="text-xl font-serif font-bold text-foreground">Groves Directory</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Sacred forest sanctuaries across India</p>
      </div>

      <div className="px-4 pb-3 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            data-testid="input-grove-search"
            placeholder="Search groves…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm bg-muted border-0"
          />
        </div>
        <button
          onClick={() => setShowFilters((v) => !v)}
          className={`flex items-center gap-1.5 px-3 h-9 rounded-lg text-sm font-medium transition-colors ${
            showFilters || hasFilters
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filter
          {hasFilters && <span className="w-1.5 h-1.5 rounded-full bg-white inline-block" />}
        </button>
      </div>

      {showFilters && (
        <div className="px-4 pb-3 space-y-2">
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Type</p>
            <div className="flex gap-2 flex-wrap">
              {GROVE_TYPES.map((t) => (
                <button
                  key={t}
                  onClick={() => setGroveType(groveType === t ? "" : t)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    groveType === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">State</p>
            <div className="flex gap-2 flex-wrap">
              {STATES.map((s) => (
                <button
                  key={s}
                  onClick={() => setState(state === s ? "" : s)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          {hasFilters && (
            <button onClick={() => { setGroveType(""); setState(""); }} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
              <X className="h-3 w-3" /> Clear filters
            </button>
          )}
        </div>
      )}

      <div className="px-4">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden bg-muted animate-pulse h-52" />
            ))}
          </div>
        ) : groves?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <TreePine className="h-10 w-10 mx-auto mb-3 opacity-20" />
            <p className="text-sm">No groves found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {(Array.isArray(groves) ? groves : []).map((grove) => (
              <Link
                key={grove.id}
                href={`/groves/${grove.id}`}
                data-testid={`card-grove-${grove.id}`}
                className="rounded-2xl overflow-hidden bg-card border border-border/60 flex flex-col active:scale-[0.97] transition-transform"
              >
                <div className="relative h-28 bg-muted overflow-hidden">
                  {grove.imageUrl ? (
                    <img src={grove.imageUrl} alt={grove.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <TreePine className="h-10 w-10 text-muted-foreground/20" />
                    </div>
                  )}
                  <div className="absolute bottom-0 inset-x-0 h-10 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute top-2 right-2">
                    <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${statusColor[grove.conservationStatus] ?? "bg-gray-100 text-gray-700"}`}>
                      {grove.conservationStatus}
                    </span>
                  </div>
                  <div className="absolute bottom-2 left-2">
                    <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-full bg-black/40 text-white backdrop-blur-sm">
                      {grove.groveType}
                    </span>
                  </div>
                </div>
                <div className="p-3 flex-1">
                  <p className="text-sm font-serif font-semibold text-foreground leading-tight line-clamp-1">{grove.name}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-0.5">
                    <MapPin className="h-2.5 w-2.5 shrink-0" />{grove.district}, {grove.state}
                  </p>
                  <p className="text-[10px] text-foreground/60 mt-1.5 line-clamp-2 leading-relaxed">{grove.description}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
