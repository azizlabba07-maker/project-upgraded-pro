import { Suspense, lazy } from "react";
import { useApp } from "@/contexts/AppContext";
import AppShell from "@/components/layout/AppShell";
import ErrorBoundary from "@/components/ErrorBoundary";
import { SkeletonPage } from "@/components/ui/skeleton";

// Lazy load pages for better performance
const WelcomeDashboard = lazy(() => import("@/components/WelcomeDashboard"));
const MarketAnalysis = lazy(() => import("@/components/MarketAnalysis"));
const OpportunityEngine = lazy(() => import("@/components/OpportunityEngine"));
const UnifiedPromptHub = lazy(() => import("@/components/UnifiedPromptHub"));
const Dashboard = lazy(() => import("@/components/Dashboard"));
const ToolsSection = lazy(() => import("@/components/ToolsSection"));
const ContentValidator = lazy(() => import("@/components/ContentValidator"));
const ContentValidatorBatch = lazy(() => import("@/components/ContentValidatorBatch"));
const StoreAnalyzer = lazy(() => import("@/components/StoreAnalyzer"));
const PortfolioTracker = lazy(() => import("@/components/PortfolioTracker"));
const InspirationLab = lazy(() => import("@/components/InspirationLab"));
const ApiKeySettings = lazy(() => import("@/components/ApiKeySettings"));
const PromptHistory = lazy(() => import("@/components/PromptHistory"));
const AIBattle = lazy(() => import("@/components/AIBattle"));
const BatchProcessor = lazy(() => import("@/components/BatchProcessor"));
const NicheExplorer = lazy(() => import("@/components/NicheExplorer"));
const AutoPilot = lazy(() => import("@/components/AutoPilot"));
const MotionEngine = lazy(() => import("@/components/MotionEngine"));
const PromptLibrary = lazy(() => import("@/components/PromptLibrary"));

const PageLoader = () => (
  <Suspense fallback={<SkeletonPage />}>
    <PageContent />
  </Suspense>
);

function PageContent() {
  const { activePage } = useApp();

  switch (activePage) {
    case "welcome":     return <WelcomeDashboard />;
    case "market":      return <MarketAnalysis />;
    case "opportunity": return <OpportunityEngine />;
    case "generator":   return <UnifiedPromptHub />;
    case "dashboard":   return <Dashboard />;
    case "tools":       return <ToolsSection />;
    case "validator":   return <ContentValidator />;
    case "validator-batch": return <ContentValidatorBatch />;
    case "store":       return <StoreAnalyzer />;
    case "portfolio":   return <PortfolioTracker />;
    case "inspiration": return <InspirationLab />;
    case "history":     return <PromptHistory />;
    case "battle":      return <AIBattle />;
    case "batch":       return <BatchProcessor />;
    case "niche":       return <NicheExplorer />;
    case "autopilot":   return <AutoPilot />;
    case "motion-engine": return <MotionEngine />;
    case "prompt-library": return <PromptLibrary />;
    case "settings":    return <ApiKeySettings />;
    default:            return <WelcomeDashboard />;
  }
}

const Index = () => {
  return (
    <AppShell>
      <ErrorBoundary>
        <PageLoader />
      </ErrorBoundary>
    </AppShell>
  );
};

export default Index;
