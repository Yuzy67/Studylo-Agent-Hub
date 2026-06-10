import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { dark } from '@clerk/themes';
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from 'wouter';
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import Landing from "@/pages/landing";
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

// REQUIRED — copy verbatim. Resolves the key from hostname for custom domains.
const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

// REQUIRED — copy verbatim. Empty in dev (intentional), auto-set in prod.
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

const clerkAppearance = {
  baseTheme: dark,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "#8B5CF6",
    colorForeground: "#F0ECFF",
    colorMutedForeground: "#8878A0",
    colorDanger: "#EF4444",
    colorBackground: "#120E1E",
    colorInput: "#1E1630",
    colorInputForeground: "#F0ECFF",
    colorNeutral: "#3D2E6B",
    fontFamily: "'DM Sans', sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "rounded-2xl w-[420px] max-w-full overflow-hidden border border-purple-500/20 shadow-[0_24px_64px_rgba(0,0,0,0.6)] bg-[#120E1E]",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-[#F0ECFF] font-semibold",
    headerSubtitle: "text-[#8878A0]",
    socialButtonsBlockButtonText: "text-[#F0ECFF] font-medium",
    socialButtonsBlockButton: "border-white/10 bg-white/[0.04] hover:bg-white/[0.07] hover:border-purple-500/30 transition-all",
    formFieldLabel: "text-[#8878A0] text-xs uppercase tracking-wider font-medium",
    formFieldInput: "bg-[#1E1630] border-white/10 text-[#F0ECFF] focus:border-purple-500/50 transition-colors rounded-xl",
    formButtonPrimary: "bg-violet-600 hover:bg-violet-500 transition-colors font-medium rounded-xl",
    footerActionLink: "text-purple-400 hover:text-purple-300 transition-colors",
    footerActionText: "text-[#8878A0]",
    dividerText: "text-[#8878A0]/60",
    dividerLine: "bg-white/[0.08]",
    identityPreviewEditButton: "text-purple-400",
    formFieldSuccessText: "text-emerald-400",
    alertText: "text-red-300",
    logoBox: "flex justify-center py-2",
    logoImage: "w-12 h-12",
    footerAction: "border-t border-white/[0.06]",
    alert: "bg-red-500/10 border-red-500/20",
    otpCodeFieldInput: "bg-[#1E1630] border-white/10 text-[#F0ECFF] rounded-lg",
    formFieldRow: "gap-3",
    main: "gap-5",
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#0A0714] px-4 relative overflow-hidden dark">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-purple-900/20 blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-[300px] h-[300px] rounded-full bg-violet-900/10 blur-[120px]" />
      </div>
      <div className="relative z-10 w-full py-12">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <img src={`${basePath}/logo.svg`} alt="Studylo" className="w-12 h-12" />
          </div>
          <h1 className="font-serif font-bold text-2xl text-[#F0ECFF] mb-1">Welcome back</h1>
          <p className="text-sm text-[#8878A0]">Sign in to continue your learning journey</p>
        </div>
        <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
        <p className="text-center mt-6 text-xs text-[#8878A0]/50">
          <a href={basePath || "/"} className="hover:text-purple-400 transition-colors">← Back to Studylo</a>
        </p>
      </div>
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#0A0714] px-4 relative overflow-hidden dark">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-purple-900/20 blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-[300px] h-[300px] rounded-full bg-violet-900/10 blur-[120px]" />
      </div>
      <div className="relative z-10 w-full py-12">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <img src={`${basePath}/logo.svg`} alt="Studylo" className="w-12 h-12" />
          </div>
          <h1 className="font-serif font-bold text-2xl text-[#F0ECFF] mb-1">Create your account</h1>
          <p className="text-sm text-[#8878A0]">Start learning and building with AI today</p>
        </div>
        <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
        <p className="text-center mt-6 text-xs text-[#8878A0]/50">
          <a href={basePath || "/"} className="hover:text-purple-400 transition-colors">← Back to Studylo</a>
        </p>
      </div>
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);
  return null;
}

function LandingRedirect() {
  return (
    <>
      <Show when="signed-in"><Redirect to="/home" /></Show>
      <Show when="signed-out"><Landing /></Show>
    </>
  );
}

function AppRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <>
      <Show when="signed-in">
        <Layout><Component /></Layout>
      </Show>
      <Show when="signed-out"><Redirect to="/" /></Show>
    </>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();
  return (
    <ClerkProvider
      publishableKey={clerkPubKey!}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome back",
            subtitle: "Sign in to continue your learning journey",
            actionText: "Don't have an account?",
            actionLink: "Sign up",
          },
        },
        signUp: {
          start: {
            title: "Join Studylo",
            subtitle: "Create your free AI study & dev account",
            actionText: "Already have an account?",
            actionLink: "Sign in",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ClerkQueryClientCacheInvalidator />
          <Switch>
            <Route path="/" component={LandingRedirect} />
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />
            <Route path="/home" component={() => <AppRoute component={Home} />} />
            <Route path="/chat" component={() => <AppRoute component={ChatPage} />} />
            <Route path="/dev-tools" component={() => <AppRoute component={DevTools} />} />
            <Route path="/study" component={() => <AppRoute component={Study} />} />
            <Route path="/notes" component={() => <AppRoute component={Notes} />} />
            <Route component={NotFound} />
          </Switch>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
