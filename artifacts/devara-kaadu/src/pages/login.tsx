import { useState } from "react";
import { useLocation } from "wouter";
import { TreePine, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/context/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

type Tab = "login" | "signup";

export default function Login() {
  const [, setLocation] = useLocation();
  const { login, signup } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState<Tab>("login");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const switchTab = (t: Tab) => {
    setTab(t);
    setError(null);
    setUsername("");
    setPassword("");
    setConfirmPassword("");
    setDisplayName("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Please enter both username and password.");
      return;
    }
    setIsLoading(true);
    setError(null);
    const result = await login(username.trim(), password);
    setIsLoading(false);
    if (result.ok) {
      toast({ title: "Welcome back!", description: "You are now signed in." });
      setLocation("/");
    } else {
      setError(result.error ?? "Invalid credentials. Please try again.");
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Username and password are required.");
      return;
    }
    if (username.trim().length < 3) {
      setError("Username must be at least 3 characters.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setIsLoading(true);
    setError(null);
    const result = await signup(username.trim(), password, displayName.trim() || undefined);
    setIsLoading(false);
    if (result.ok) {
      toast({ title: "Account created!", description: "Welcome to Devara Kaadu." });
      setLocation("/");
    } else {
      setError(result.error ?? "Sign up failed. Please try again.");
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{
        backgroundImage: "url('https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600&q=80')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="absolute inset-0 bg-black/55" />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-3 mb-1">
            <TreePine className="h-10 w-10 text-emerald-400" />
            <span className="font-serif font-bold text-3xl text-white tracking-tight">
              Devara Kaadu
            </span>
          </div>
          <p className="text-emerald-200 text-sm font-medium">Sacred Grove Sentinel</p>
        </div>

        <Card className="border-0 shadow-2xl bg-card/95 backdrop-blur">
          {/* Tab switcher */}
          <div className="flex border-b">
            <button
              onClick={() => switchTab("login")}
              className={`flex-1 py-3.5 text-sm font-semibold transition-colors rounded-tl-xl ${
                tab === "login"
                  ? "text-emerald-700 border-b-2 border-emerald-600 bg-emerald-50/60 dark:text-emerald-300 dark:border-emerald-500 dark:bg-emerald-950/30"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => switchTab("signup")}
              className={`flex-1 py-3.5 text-sm font-semibold transition-colors rounded-tr-xl ${
                tab === "signup"
                  ? "text-emerald-700 border-b-2 border-emerald-600 bg-emerald-50/60 dark:text-emerald-300 dark:border-emerald-500 dark:bg-emerald-950/30"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Create Account
            </button>
          </div>

          <CardHeader className="text-center pb-2 pt-5">
            <CardTitle className="font-serif text-xl">
              {tab === "login" ? "Welcome back" : "Join the sentinel network"}
            </CardTitle>
            <CardDescription>
              {tab === "login"
                ? "Sign in to access the conservation dashboard"
                : "Create your free account to report and track threats"}
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-2 pb-6">
            {tab === "login" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-username">Username</Label>
                  <Input
                    id="login-username"
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    autoFocus
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>
                )}

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Signing in…" : "Sign In"}
                </Button>

                <p className="text-center text-xs text-muted-foreground pt-1">
                  Demo: <code className="font-mono">admin</code> / <code className="font-mono">grove123</code>
                </p>
              </form>
            ) : (
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-displayname">Display Name <span className="text-muted-foreground font-normal">(optional)</span></Label>
                  <Input
                    id="signup-displayname"
                    type="text"
                    placeholder="Your full name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    autoComplete="name"
                    autoFocus
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-username">Username</Label>
                  <Input
                    id="signup-username"
                    type="text"
                    placeholder="Min. 3 characters"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="signup-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Min. 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="new-password"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-confirm">Confirm Password</Label>
                  <Input
                    id="signup-confirm"
                    type={showPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                </div>

                {error && (
                  <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>
                )}

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Creating account…" : "Create Account"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-xs text-white/50 mt-6 font-serif italic">
          Protecting the sacred groves, one leaf at a time.
        </p>
      </div>
    </div>
  );
}
