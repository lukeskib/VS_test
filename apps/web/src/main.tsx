import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { BottomNav, type AppRoute } from "./components/BottomNav";
import { type LensMode } from "./config/lensCopy";
import "./index.css";
import "./styles/globals.css";
import { OnboardingPage } from "./pages/OnboardingPage";
import { TodayPage } from "./pages/TodayPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { TodayDailyField } from "./pages/TodayDailyField";
import { AlchemyCoach, type RitualTriggerPayload } from "./pages/AlchemyCoach";
import { SignatureRitualPlayer } from "./pages/SignatureRitualPlayer";
import { ToroidalSanctuary } from "./pages/ToroidalSanctuary";
import { PrivacyMemoryVault } from "./pages/PrivacyMemoryVault";
import { WeeklyReviewPage } from "./pages/WeeklyReviewPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { ManifestationPage } from "./pages/ManifestationPage";
import { RitualLibraryPage } from "./pages/RitualLibraryPage";
import { MilestonesPage } from "./pages/MilestonesPage";
import { MeditationPage } from "./pages/MeditationPage";
import { SettingsPage } from "./pages/SettingsPage";
import { SupportPage } from "./pages/SupportPage";
import { OpsReadinessPage } from "./pages/OpsReadinessPage";
import { BetaOpsPage } from "./pages/BetaOpsPage";
import { LaunchReadinessPage } from "./pages/LaunchReadinessPage";
import { TermsPage } from "./pages/TermsPage";
import { PrivacyPolicyPage } from "./pages/PrivacyPolicyPage";
import { SymbolicDisclaimerPage } from "./pages/SymbolicDisclaimerPage";
import { DataDeletionPolicyPage } from "./pages/DataDeletionPolicyPage";
import { CalibrationPage } from "./pages/CalibrationPage";
import { ConstellationVaultPage } from "./pages/ConstellationVaultPage";
import { clearSession, getUserId, setSession } from "./lib/session";
import { api, API_CONFIGURATION_ERROR } from "./lib/api";

const queryClient = new QueryClient();
const SESSION_REFRESH_THRESHOLD_MS = 24 * 60 * 60 * 1000;
const SHOW_SESSION_DEBUG_CONTROLS = import.meta.env.DEV || import.meta.env.VITE_SHOW_SESSION_DEBUG === "1";
const STITCH_ROUTE_PREFIX = "/stitch";
const STITCH_FLOW_ROUTES: AppRoute[] = ["/today", "/coach", "/ritual", "/sanctuary", "/vault"];

function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const [route, setRoute] = useState<AppRoute>("/today");
  const [lensMode, setLensMode] = useState<LensMode>("grounded");
  const [starBalance, setStarBalance] = useState<number>(3);
  const [activeNode, setActiveNode] = useState<number>(4);
  const [activeRitual, setActiveRitual] = useState<RitualTriggerPayload>({
    ritual_type: "worst_case_best_case_reset",
    focus_intention: "",
  });
  const isSignedIn = Boolean(getUserId());
  const canShowLogout = isSignedIn && location.pathname !== "/onboarding";
  const [sessionExpiry, setSessionExpiry] = useState<string | null>(null);
  const [sessionStatus, setSessionStatus] = useState("");
  const isStitchRoute = location.pathname.startsWith(`${STITCH_ROUTE_PREFIX}/`);

  useEffect(() => {
    if (!isStitchRoute) return;
    const stitchPath = location.pathname.replace(STITCH_ROUTE_PREFIX, "");
    if (STITCH_FLOW_ROUTES.includes(stitchPath as AppRoute)) {
      setRoute(stitchPath as AppRoute);
    }
  }, [isStitchRoute, location.pathname]);

  useEffect(() => {
    if (!isSignedIn || API_CONFIGURATION_ERROR) return;
    api
      .fieldToday()
      .then((data: unknown) => {
        const parsed = data as { lens_mode?: LensMode; star_balance?: number; field?: { active_node?: number } };
        if (parsed.lens_mode) setLensMode(parsed.lens_mode);
        if (typeof parsed.star_balance === "number") setStarBalance(parsed.star_balance);
        if (typeof parsed.field?.active_node === "number") setActiveNode(parsed.field.active_node);
      })
      .catch(() => undefined);
  }, [isSignedIn]);

  const handleLaunchRitual = (payload: RitualTriggerPayload) => {
    setActiveRitual(payload);
    setRoute("/ritual");
    navigate(`${STITCH_ROUTE_PREFIX}/ritual`);
  };

  const handleFlowNavigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    navigate(`${STITCH_ROUTE_PREFIX}${nextRoute}`);
  };

  useEffect(() => {
    if (API_CONFIGURATION_ERROR) return;

    if (!canShowLogout) {
      setSessionExpiry(null);
      setSessionStatus("");
      return;
    }

    api.getSession()
      .then(async (session) => {
        const expiryMs = Date.parse(session.expiresAt);
        if (!Number.isNaN(expiryMs) && expiryMs - Date.now() <= SESSION_REFRESH_THRESHOLD_MS) {
          const refreshed = await api.refreshSession();
          setSession(refreshed.userId, refreshed.sessionToken);
          setSessionExpiry(new Date(refreshed.expiresAt).toLocaleString());
          setSessionStatus("Session auto-extended.");
          return;
        }
        setSessionExpiry(new Date(session.expiresAt).toLocaleString());
      })
      .catch(() => {
        setSessionExpiry(null);
      });
  }, [canShowLogout, location.pathname]);

  async function handleLogout() {
    try {
      await api.logout();
    } catch {
      // Session may already be invalid; local cleanup still applies.
    } finally {
      clearSession();
      navigate("/onboarding", { replace: true });
    }
  }

  async function handleRefreshSession() {
    setSessionStatus("");
    try {
      const refreshed = await api.refreshSession();
      setSession(refreshed.userId, refreshed.sessionToken);
      setSessionExpiry(new Date(refreshed.expiresAt).toLocaleString());
      setSessionStatus("Session extended.");
    } catch (error) {
      setSessionStatus(error instanceof Error ? error.message : "Failed to extend session.");
    }
  }

  return (
    <div className={isStitchRoute ? "" : "app-shell"}>
      {!isStitchRoute && (
        <header className="app-header">
          <div>
            <h1>PSIRUK</h1>
            <p>From reactive survival to sovereign creation.</p>
            {sessionExpiry && <p className="session-expiry">Session expires: {sessionExpiry}</p>}
            {sessionStatus && (
              <p className="session-expiry status-message" role="status" aria-live="polite">
                {sessionStatus}
              </p>
            )}
          </div>
          {canShowLogout && (
            <nav className="link-row" aria-label="Session actions">
              {SHOW_SESSION_DEBUG_CONTROLS && (
                <button type="button" onClick={() => void handleRefreshSession()}>
                  Extend session
                </button>
              )}
              <button type="button" onClick={() => void handleLogout()}>
                Logout
              </button>
            </nav>
          )}
        </header>
      )}
      {API_CONFIGURATION_ERROR && (
        <p className="error" role="alert">
          {API_CONFIGURATION_ERROR}
        </p>
      )}
      <Routes>
        <Route path="/" element={<Navigate to="/onboarding" replace />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/calibrate" element={<CalibrationPage />} />
        <Route path="/today" element={<TodayPage />} />
        <Route path="/privacy-memory" element={<PrivacyPage />} />
        <Route path="/stitch" element={<Navigate to="/stitch/today" replace />} />
        <Route
          path="/stitch/today"
          element={
            <TodayDailyField
              starBalance={starBalance}
              initialLensMode={lensMode}
              onLensChange={setLensMode}
              onNavigate={handleFlowNavigate}
              onActiveNodeChange={setActiveNode}
            />
          }
        />
        <Route
          path="/stitch/coach"
          element={
            <AlchemyCoach
              lensMode={lensMode}
              activeNode={activeNode}
              onLaunchRitual={handleLaunchRitual}
              onNavigate={handleFlowNavigate}
            />
          }
        />
        <Route
          path="/stitch/ritual"
          element={
            <SignatureRitualPlayer
              ritualType={activeRitual.ritual_type}
              focusIntention={activeRitual.focus_intention || undefined}
              activeNode={activeNode}
              lensMode={lensMode}
              onExit={() => handleFlowNavigate("/today")}
              onComplete={() => handleFlowNavigate("/today")}
            />
          }
        />
        <Route path="/stitch/sanctuary" element={<ToroidalSanctuary initialStarBalance={starBalance} lensMode={lensMode} />} />
        <Route path="/stitch/privacy-memory" element={<Navigate to="/stitch/vault" replace />} />
        <Route path="/stitch/vault" element={<PrivacyMemoryVault starBalance={starBalance} initialLensMode={lensMode} onLensChange={setLensMode} />} />
        <Route path="/rituals" element={<RitualLibraryPage />} />
        <Route path="/meditation" element={<MeditationPage />} />
        <Route path="/manifestation" element={<ManifestationPage />} />
        <Route path="/milestones" element={<MilestonesPage />} />
        <Route path="/weekly-review" element={<WeeklyReviewPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/vault" element={<ConstellationVaultPage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/ops-readiness" element={<OpsReadinessPage />} />
        <Route path="/beta-ops" element={<BetaOpsPage />} />
        <Route path="/launch-readiness" element={<LaunchReadinessPage />} />
        <Route path="/legal/terms" element={<TermsPage />} />
        <Route path="/legal/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/legal/symbolic-disclaimer" element={<SymbolicDisclaimerPage />} />
        <Route path="/legal/data-deletion" element={<DataDeletionPolicyPage />} />
      </Routes>
      {isStitchRoute && route !== "/ritual" && <BottomNav currentRoute={route} onNavigate={handleFlowNavigate} />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>
);
