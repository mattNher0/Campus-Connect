import { Switch, Route, Redirect, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { ThemeProvider } from "@/hooks/use-theme";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import Dashboard from "@/pages/dashboard";
import Channels from "@/pages/channels";
import ChannelDetail from "@/pages/channel-detail";
import PostDetail from "@/pages/post-detail";
import Messages from "@/pages/messages";
import People from "@/pages/people";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component, ...rest }: { component: React.ComponentType<any>; [key: string]: any }) {
  const { userId } = useAuth();

  if (!userId) {
    return <Redirect to="/login" />;
  }

  return (
    <AppLayout>
      <Component {...rest} />
    </AppLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/">{(params) => <ProtectedRoute component={Dashboard} params={params} />}</Route>
      <Route path="/channels">{(params) => <ProtectedRoute component={Channels} params={params} />}</Route>
      <Route path="/channels/:id">{(params) => <ProtectedRoute component={ChannelDetail} params={params} />}</Route>
      <Route path="/posts/:id">{(params) => <ProtectedRoute component={PostDetail} params={params} />}</Route>
      <Route path="/messages">{(params) => <ProtectedRoute component={Messages} params={params} />}</Route>
      <Route path="/people">{(params) => <ProtectedRoute component={People} params={params} />}</Route>
      <Route path="/profile">{(params) => <ProtectedRoute component={Profile} params={params} />}</Route>
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
