import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../lib/api";
import { getUserId } from "../lib/session";

type LaunchGate = {
  id: string;
  gateDate: string;
  decisionsLocked: boolean;
  backendContractsApproved: boolean;
  frontendFlowsApproved: boolean;
  legalDocsDrafted: boolean;
  crisisResourcesConfigured: boolean;
  analyticsSchemaApproved: boolean;
  promptSafetyOwner: string | null;
  privacyComplianceOwner: string | null;
  supportTriageOwner: string | null;
  evidenceLinks: Partial<Record<LaunchEvidenceKey, string>>;
  notes: string | null;
  readyToLaunch: boolean;
  createdAt: string;
};

type LaunchEvidenceKey =
  | "decisionsLocked"
  | "backendContractsApproved"
  | "frontendFlowsApproved"
  | "legalDocsDrafted"
  | "crisisResourcesConfigured"
  | "analyticsSchemaApproved";

type CadenceAlerts = {
  staleOpsChecks: Array<{
    checkType: string;
    daysSinceLastEntry: number | null;
  }>;
  unresolvedFollowups: { count: number };
  staleBetaOpsReview: {
    isStale: boolean;
    weekStart: string | null;
    daysSinceLastReview: number | null;
  };
  hasAlerts: boolean;
};

type LaunchReadinessSummary = {
  launchSignal: {
    readyToLaunch: boolean;
    gateReady: boolean;
    opsReady: boolean;
    betaCadenceHealthy: boolean;
  };
  opsNeedsFollowupCount: number;
  cadenceAlerts: CadenceAlerts;
};

const WINDOW_OPTIONS = [30, 60, 90, 180, 365];

export function LaunchReadinessPage() {
  const userId = getUserId();
  const [windowDays, setWindowDays] = useState(180);
  const [gateDate, setGateDate] = useState("");
  const [decisionsLocked, setDecisionsLocked] = useState(false);
  const [backendContractsApproved, setBackendContractsApproved] = useState(false);
  const [frontendFlowsApproved, setFrontendFlowsApproved] = useState(false);
  const [legalDocsDrafted, setLegalDocsDrafted] = useState(false);
  const [crisisResourcesConfigured, setCrisisResourcesConfigured] = useState(false);
  const [analyticsSchemaApproved, setAnalyticsSchemaApproved] = useState(false);
  const [promptSafetyOwner, setPromptSafetyOwner] = useState("");
  const [privacyComplianceOwner, setPrivacyComplianceOwner] = useState("");
  const [supportTriageOwner, setSupportTriageOwner] = useState("");
  const [evidenceLinks, setEvidenceLinks] = useState<Partial<Record<LaunchEvidenceKey, string>>>({});
  const [notes, setNotes] = useState("");
  const [gates, setGates] = useState<LaunchGate[]>([]);
  const [latestReadyToLaunch, setLatestReadyToLaunch] = useState(false);
  const [summary, setSummary] = useState<LaunchReadinessSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const loadGates = async () => {
    if (!userId) return;
    setLoading(true);
    setError("");
    try {
      const response = (await api.listLaunchReadinessGates(windowDays)) as {
        latestReadyToLaunch: boolean;
        gates: LaunchGate[];
      };
      const summaryResponse = (await api.launchReadinessSummary(windowDays)) as LaunchReadinessSummary;
      setLatestReadyToLaunch(Boolean(response.latestReadyToLaunch));
      setGates(response.gates ?? []);
      setSummary(summaryResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load launch readiness history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadGates();
  }, [userId, windowDays]);

  if (!userId) return <Navigate to="/onboarding" replace />;

  async function submitGate(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setStatus("");
    setError("");
    try {
      const created = (await api.createLaunchReadinessGate({
        gateDate: gateDate.trim() || undefined,
        decisionsLocked,
        backendContractsApproved,
        frontendFlowsApproved,
        legalDocsDrafted,
        crisisResourcesConfigured,
        analyticsSchemaApproved,
        promptSafetyOwner: promptSafetyOwner.trim() || undefined,
        privacyComplianceOwner: privacyComplianceOwner.trim() || undefined,
        supportTriageOwner: supportTriageOwner.trim() || undefined,
        evidenceLinks,
        notes: notes.trim() || undefined,
      })) as LaunchGate;
      setStatus(created.readyToLaunch ? "Launch gate passed: ready to launch." : "Launch gate saved: follow-up still needed.");
      await loadGates();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save launch readiness gate");
    } finally {
      setSubmitting(false);
    }
  }

  function setEvidenceLink(key: LaunchEvidenceKey, value: string) {
    setEvidenceLinks((prev) => {
      const trimmed = value.trim();
      if (!trimmed) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: trimmed };
    });
  }

  return (
    <main>
      <h2>Launch readiness gate</h2>

      <section className="panel">
        <p>Latest gate status: {latestReadyToLaunch ? "Ready to launch" : "Not launch-ready yet"}</p>
        {summary && (
          <>
            <p>Combined launch signal: {summary.launchSignal.readyToLaunch ? "Ready" : "Not ready"}</p>
            <p>
              Gate: {summary.launchSignal.gateReady ? "ready" : "not ready"} · Ops:{" "}
              {summary.launchSignal.opsReady ? "ready" : `${summary.opsNeedsFollowupCount} follow-up item(s)`} · Beta
              cadence: {summary.launchSignal.betaCadenceHealthy ? "healthy" : "needs attention"}
            </p>
            {summary.cadenceAlerts?.hasAlerts ? (
              <p>
                Cadence alerts: {summary.cadenceAlerts.staleOpsChecks.length} stale check type(s),{" "}
                {summary.cadenceAlerts.unresolvedFollowups.count} unresolved follow-up(s), beta review{" "}
                {summary.cadenceAlerts.staleBetaOpsReview.isStale ? "stale" : "fresh"}.
              </p>
            ) : (
              <p className="success">Cadence alerts: none.</p>
            )}
          </>
        )}
        <label>
          History window
          <select value={windowDays} onChange={(e) => setWindowDays(Number(e.target.value))}>
            {WINDOW_OPTIONS.map((days) => (
              <option key={days} value={days}>
                Last {days} days
              </option>
            ))}
          </select>
        </label>
      </section>

      <form className="panel" aria-label="Interactive form" onSubmit={submitGate}>
        <h3>Log launch-readiness gate</h3>
        <label>
          Gate date (optional)
          <input type="date" value={gateDate} onChange={(e) => setGateDate(e.target.value)} />
        </label>

        <label className="check">
          <input type="checkbox" checked={decisionsLocked} onChange={(e) => setDecisionsLocked(e.target.checked)} />
          Locked decisions unchanged
        </label>
        <label>
          Evidence link (locked decisions)
          <input
            type="url"
            value={evidenceLinks.decisionsLocked ?? ""}
            onChange={(e) => setEvidenceLink("decisionsLocked", e.target.value)}
            maxLength={1000}
            placeholder="https://..."
          />
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={backendContractsApproved}
            onChange={(e) => setBackendContractsApproved(e.target.checked)}
          />
          Backend contracts approved
        </label>
        <label>
          Evidence link (backend contracts)
          <input
            type="url"
            value={evidenceLinks.backendContractsApproved ?? ""}
            onChange={(e) => setEvidenceLink("backendContractsApproved", e.target.value)}
            maxLength={1000}
            placeholder="https://..."
          />
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={frontendFlowsApproved}
            onChange={(e) => setFrontendFlowsApproved(e.target.checked)}
          />
          Frontend flows approved
        </label>
        <label>
          Evidence link (frontend flows)
          <input
            type="url"
            value={evidenceLinks.frontendFlowsApproved ?? ""}
            onChange={(e) => setEvidenceLink("frontendFlowsApproved", e.target.value)}
            maxLength={1000}
            placeholder="https://..."
          />
        </label>
        <label className="check">
          <input type="checkbox" checked={legalDocsDrafted} onChange={(e) => setLegalDocsDrafted(e.target.checked)} />
          Legal/privacy docs drafted
        </label>
        <label>
          Evidence link (legal/privacy docs)
          <input
            type="url"
            value={evidenceLinks.legalDocsDrafted ?? ""}
            onChange={(e) => setEvidenceLink("legalDocsDrafted", e.target.value)}
            maxLength={1000}
            placeholder="https://..."
          />
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={crisisResourcesConfigured}
            onChange={(e) => setCrisisResourcesConfigured(e.target.checked)}
          />
          Crisis resources configured
        </label>
        <label>
          Evidence link (crisis resources)
          <input
            type="url"
            value={evidenceLinks.crisisResourcesConfigured ?? ""}
            onChange={(e) => setEvidenceLink("crisisResourcesConfigured", e.target.value)}
            maxLength={1000}
            placeholder="https://..."
          />
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={analyticsSchemaApproved}
            onChange={(e) => setAnalyticsSchemaApproved(e.target.checked)}
          />
          Analytics schema approved
        </label>
        <label>
          Evidence link (analytics schema)
          <input
            type="url"
            value={evidenceLinks.analyticsSchemaApproved ?? ""}
            onChange={(e) => setEvidenceLink("analyticsSchemaApproved", e.target.value)}
            maxLength={1000}
            placeholder="https://..."
          />
        </label>

        <label>
          Prompt/Safety QA owner
          <input value={promptSafetyOwner} onChange={(e) => setPromptSafetyOwner(e.target.value)} maxLength={120} />
        </label>
        <label>
          Privacy/Compliance owner
          <input
            value={privacyComplianceOwner}
            onChange={(e) => setPrivacyComplianceOwner(e.target.value)}
            maxLength={120}
          />
        </label>
        <label>
          Support Triage owner
          <input value={supportTriageOwner} onChange={(e) => setSupportTriageOwner(e.target.value)} maxLength={120} />
        </label>

        <label>
          Notes (optional)
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} maxLength={3000} />
        </label>

        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save launch gate"}
        </button>
      </form>

      <section className="panel">
        <h3>Recent launch gates</h3>
        {loading ? (
          <p>Loading gates...</p>
        ) : gates.length === 0 ? (
          <p>No launch gates logged in this window.</p>
        ) : (
          <ul>
            {gates.map((gate) => (
              <li key={gate.id}>
                <strong>{gate.gateDate}</strong> · {gate.readyToLaunch ? "ready" : "not ready"}
                <br />
                Owners: {gate.promptSafetyOwner ?? "—"} / {gate.privacyComplianceOwner ?? "—"} /{" "}
                {gate.supportTriageOwner ?? "—"}
                {Object.keys(gate.evidenceLinks ?? {}).length > 0 ? (
                  <>
                    <br />
                    Evidence:{" "}
                    {Object.entries(gate.evidenceLinks).map(([key, url], index) => (
                      <span key={`${gate.id}-${key}`}>
                        {index > 0 ? " · " : ""}
                        <a href={url} target="_blank" rel="noreferrer">
                          {key}
                        </a>
                      </span>
                    ))}
                  </>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      {status && <p className="success status-message" role="status">{status}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      <nav className="link-row" aria-label="Page links">
        <Link to="/today">Back to today</Link>
        <Link to="/settings">Settings</Link>
      </nav>
    </main>
  );
}
