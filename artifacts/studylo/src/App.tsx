import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import Home from "@/pages/home";
import ChatPage from "@/pages/chat";
import DevTools from "@/pages/dev-tools";
import Study from "@/pages/study";
import Notes from "@/pages/notes";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
    mutations: { retry: 0 },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/chat">
        <Layout>
          <ChatPage />
        </Layout>
      </Route>
      <Route path="/dev-tools">
        <Layout>
          <DevTools />
        </Layout>
      </Route>
      <Route path="/study">
        <Layout>
          <Study />
        </Layout>
      </Route>
      <Route path="/notes">
        <Layout>
          <Notes />
        </Layout>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
