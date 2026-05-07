import { Link, useLocation } from "wouter";
import { TreePine, AlertTriangle, BookOpen, Leaf, Map } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Sanctuary", icon: TreePine },
    { href: "/groves", label: "Groves", icon: Map },
    { href: "/species", label: "Species", icon: Leaf },
    { href: "/legends", label: "Legends", icon: BookOpen },
    { href: "/alerts", label: "Alerts", icon: AlertTriangle },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto flex h-16 items-center px-4">
          <Link href="/" className="flex items-center gap-2 mr-8">
            <TreePine className="h-6 w-6 text-primary" />
            <span className="font-serif font-bold text-lg tracking-tight text-primary">Devara Kaadu</span>
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 transition-colors hover:text-primary ${
                    isActive ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="flex-1">
        {children}
      </main>
      <footer className="border-t bg-card py-6 md:py-0">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row px-4">
          <p className="text-sm leading-loose text-muted-foreground font-serif italic">
            Protecting the sacred groves, one leaf at a time.
          </p>
        </div>
      </footer>
    </div>
  );
}
