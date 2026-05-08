import { Link, useLocation } from "wouter";
import { TreePine, AlertTriangle, BookOpen, Leaf, Map, LogIn, LogOut, User, Home } from "lucide-react";
import { useAuth } from "@/context/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NAV_TABS = [
  { href: "/", label: "Home", icon: Home, exact: true },
  { href: "/groves", label: "Groves", icon: Map },
  { href: "/species", label: "Species", icon: Leaf },
  { href: "/legends", label: "Legends", icon: BookOpen },
  { href: "/alerts", label: "Alerts", icon: AlertTriangle },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, isLoading, logout } = useAuth();

  const isActive = (tab: typeof NAV_TABS[0]) =>
    tab.exact ? location === tab.href : location === tab.href || location.startsWith(tab.href + "/");

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-2xl mx-auto relative">
      {/* Top App Bar */}
      <header className="sticky top-0 z-50 w-full bg-card/90 backdrop-blur border-b border-border/50">
        <div className="flex h-14 items-center px-4">
          <Link href="/" className="flex items-center gap-2">
            <TreePine className="h-5 w-5 text-primary" />
            <span className="font-serif font-bold text-base tracking-tight text-primary">Devara Kaadu</span>
          </Link>

          <div className="ml-auto">
            {!isLoading && (
              user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-colors">
                      <span className="text-sm font-bold text-primary">
                        {(user.displayName ?? user.username).charAt(0).toUpperCase()}
                      </span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <div className="px-2 py-1.5">
                      <p className="text-xs text-muted-foreground">Signed in as</p>
                      <p className="text-sm font-semibold truncate">{user.displayName ?? user.username}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="cursor-pointer text-destructive focus:text-destructive gap-2" onClick={logout}>
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link href="/login" className="flex items-center justify-center w-8 h-8 rounded-full bg-muted hover:bg-muted/80 transition-colors">
                  <LogIn className="h-4 w-4 text-muted-foreground" />
                </Link>
              )
            )}
          </div>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1 pb-20">
        {children}
      </main>

      {/* Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-2xl z-50 bg-card/95 backdrop-blur border-t border-border/50">
        <div className="flex items-stretch h-16">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = isActive(tab);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center flex-1 gap-1 transition-all text-[10px] font-medium ${
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <div className={`flex items-center justify-center w-10 h-6 rounded-full transition-all ${
                  active ? "bg-primary/10" : ""
                }`}>
                  <Icon className={`transition-all ${active ? "h-5 w-5" : "h-4.5 w-4.5"}`} strokeWidth={active ? 2.5 : 2} />
                </div>
                {tab.label}
              </Link>
            );
          })}
        </div>
        {/* Safe area spacer for iOS */}
        <div className="h-safe-bottom" />
      </nav>
    </div>
  );
}
