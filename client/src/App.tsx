// export default App;
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import GhatDetails from "@/pages/ghat-details";
import AdminDashboard from "@/pages/admin";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/ghat/:id" component={GhatDetails} />
      <Route path="/admin" component={AdminDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // 🔹 Initialize session on first load
  useEffect(() => {
    const initSession = async () => {
      const existing = localStorage.getItem("sessionId");
      if (!existing) {
        try {
          const res = await fetch("http://localhost:5000/api/sessions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userId:"guest-123",
              tourMode: "auto",
              language: "hindi",
            }),
          });
          const data = await res.json();
          if (data?.id) {
            localStorage.setItem("sessionId", data.id);
          }
        } catch (err) {
          console.error("Failed to create session:", err);
        }
      }
    };

    initSession();
  }, []);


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
