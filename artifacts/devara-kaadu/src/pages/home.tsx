import { Link } from "wouter";
import { TreePine, AlertTriangle, ShieldCheck, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetGrovesSummary, useGetAlertStats, useListGroves } from "@workspace/api-client-react";

export default function Home() {
  const { data: summary, isLoading: isLoadingSummary } = useGetGrovesSummary();
  const { data: alertStats, isLoading: isLoadingAlerts } = useGetAlertStats();
  const { data: featuredGroves, isLoading: isLoadingGroves } = useListGroves({ });

  return (
    <div className="flex flex-col gap-12 pb-12">
      {/* Hero Section */}
      <section className="relative w-full h-[600px] flex items-center justify-center">
        <div className="absolute inset-0 bg-black/40 z-10" />
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600&q=85')" }}
        />
        <div className="relative z-20 container mx-auto px-4 text-center text-white">
          <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-tight mb-6 drop-shadow-lg">
            Devara Kaadu
          </h1>
          <p className="text-xl md:text-2xl max-w-2xl mx-auto font-medium drop-shadow-md mb-8 text-white/90">
            A digital sanctuary for India's sacred groves. Discover ancient wisdom, document biodiversity, and protect our ecological heritage.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button size="lg" className="bg-primary/90 hover:bg-primary text-primary-foreground backdrop-blur" asChild>
              <Link href="/groves">Explore Groves</Link>
            </Button>
            <Button size="lg" variant="outline" className="bg-background/20 hover:bg-background/40 text-white border-white/30 backdrop-blur" asChild>
              <Link href="/alerts/new">Report Alert</Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4">
        {/* Stats Section */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <Card className="bg-card border-card-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-medium">Sacred Groves</CardTitle>
              <TreePine className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              {isLoadingSummary ? (
                <div className="h-8 w-24 animate-pulse bg-muted rounded" />
              ) : (
                <div className="text-3xl font-bold">{summary?.total || 0}</div>
              )}
              <p className="text-sm text-muted-foreground mt-1">Documented sanctuaries</p>
            </CardContent>
          </Card>
          
          <Card className="bg-card border-card-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-medium">Active Alerts</CardTitle>
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </CardHeader>
            <CardContent>
              {isLoadingAlerts ? (
                <div className="h-8 w-24 animate-pulse bg-muted rounded" />
              ) : (
                <div className="text-3xl font-bold text-destructive">{alertStats?.reported || 0}</div>
              )}
              <p className="text-sm text-muted-foreground mt-1">Requiring immediate attention</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-card-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-medium">Conservation</CardTitle>
              <ShieldCheck className="h-5 w-5 text-accent" />
            </CardHeader>
            <CardContent>
              {isLoadingSummary ? (
                <div className="h-8 w-24 animate-pulse bg-muted rounded" />
              ) : (
                <div className="text-3xl font-bold text-accent">
                  {summary?.byStatus.find(s => s.conservationStatus === 'Well-preserved')?.count || 0}
                </div>
              )}
              <p className="text-sm text-muted-foreground mt-1">Well-preserved groves</p>
            </CardContent>
          </Card>
        </section>

        {/* Featured Groves */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-serif font-bold text-foreground">Featured Sanctuaries</h2>
            <Button variant="ghost" asChild>
              <Link href="/groves">View All</Link>
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoadingGroves ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="h-48 bg-muted rounded-t-lg" />
                  <CardHeader><div className="h-6 bg-muted rounded w-2/3" /></CardHeader>
                  <CardContent><div className="h-4 bg-muted rounded w-full" /></CardContent>
                </Card>
              ))
            ) : featuredGroves?.slice(0, 3).map((grove) => (
              <Card key={grove.id} className="overflow-hidden hover-elevate transition-all group flex flex-col">
                <div className="aspect-video w-full bg-muted relative overflow-hidden">
                  {grove.imageUrl ? (
                    <img 
                      src={grove.imageUrl} 
                      alt={grove.name} 
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-secondary">
                      <TreePine className="h-12 w-12 text-muted-foreground/50" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="px-2.5 py-1 text-xs font-medium bg-background/90 backdrop-blur rounded shadow-sm text-foreground">
                      {grove.groveType}
                    </span>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="font-serif text-xl">{grove.name}</CardTitle>
                  <CardDescription className="flex items-center gap-1.5 mt-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {grove.district}, {grove.state}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-muted-foreground text-sm line-clamp-3">
                    {grove.description}
                  </p>
                </CardContent>
                <div className="p-6 pt-0 mt-auto">
                  <Button variant="outline" className="w-full" asChild>
                    <Link href={`/groves/${grove.id}`}>Explore Sanctuary</Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Call to Action */}
        <section className="bg-primary/5 rounded-2xl p-8 md:p-12 border border-primary/10 text-center">
          <h2 className="text-3xl font-serif font-bold mb-4 text-primary">Join the Sentinel Network</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-8 text-lg">
            Help us document and protect these fragile ecosystems. Whether you're recording a new species, sharing an ancient legend, or reporting a conservation threat — your contribution matters.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/alerts/new">Report a Threat</Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
