import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { Navigation } from "@/components/Navigation";
import { Loader2 } from "lucide-react";

import Login from "@/pages/Login";
import Bills from "@/pages/Bills";
import NewBill from "@/pages/NewBill";
import BillDetails from "@/pages/BillDetails";
import Sales from "@/pages/Sales";
import StockAdd from "@/pages/StockAdd";
import StockTracking from "@/pages/StockTracking";
import NotFound from "@/pages/not-found";

function PrivateRoute({ component: Component, ...rest }: any) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    setLocation("/login");
    return null;
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Navigation />
      <main className="flex-1 md:ml-64 p-4 md:p-8 overflow-y-auto">
        <Component {...rest} />
      </main>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      {/* Protected Routes */}
      <Route path="/">
        <PrivateRoute component={Bills} />
      </Route>
      <Route path="/bills/new">
        <PrivateRoute component={NewBill} />
      </Route>
      <Route path="/bills/:id">
        <PrivateRoute component={BillDetails} />
      </Route>
      <Route path="/sales">
        <PrivateRoute component={Sales} />
      </Route>
      <Route path="/stock/add">
        <PrivateRoute component={StockAdd} />
      </Route>
      <Route path="/stock/tracking">
        <PrivateRoute component={StockTracking} />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
