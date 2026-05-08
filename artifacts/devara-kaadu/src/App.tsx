import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";
import { AuthProvider } from "@/context/auth";

import Home from "@/pages/home";
import Groves from "@/pages/groves";
import GroveDetail from "@/pages/grove-detail";
import Species from "@/pages/species";
import Legends from "@/pages/legends";
import Alerts from "@/pages/alerts";
import AlertNew from "@/pages/alert-new";
import Login from "@/pages/login";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route>
        <Layout>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/groves" component={Groves} />
            <Route path="/groves/:id" component={GroveDetail} />
            <Route path="/species" component={Species} />
            <Route path="/legends" component={Legends} />
            <Route path="/alerts" component={Alerts} />
            <Route path="/alerts/new" component={AlertNew} />
            <Route component={NotFound} />
          </Switch>
        </Layout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
