import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../lib/api";
import { getUserId } from "../lib/session";

type CheckType =
  | "safety_qa_audit"
  | "privacy_deletion_drill"
  | "crisis_resource_review"
  | "support_triage_review";

type CheckStatus = "passed" | "needs_followup";

type OpsCheck = {
  id: string;
  checkType: CheckType;
  status: CheckStatus;
  notes: string | null;
  evidenceUrl: string | null;
  periodStart: string;
  createdAt: string;
};

type CadenceAlerts = {
  staleOpsChecks: Array<{
    checkType: CheckType;
    daysSinceLastEntry: number | null;
    lastCreatedAt: string | null;
  }>;
  unresolvedFollowups: {
    count: number;
    items: Array<{
      id: string;
      checkType: CheckType;
      ageDays: number | null;
      evidenceUrl: string | null;
    }>;
  };
  staleBetaOpsReview: {
    isStale: boolean;
    weekStart: string | null;
    daysSinceLastReview: number | null;
  };
  hasAlerts: boolean;
};

const CHECK_LABELS: Record<CheckType, string> = {
  safety_qa_audit: "Safety QA audit",
  privacy_deletion_drill: "Privacy deletion drill",
  crisis_resource_review: "Crisis resource review",
  support_triage_review: "Support triage review",
};

const WINDOW_OPTIONS = [30, 60, 90, 180, 365];

export function OpsReadinessPage() {
  const userId = getUserId();
  const [windowDays, setWindowDays] = useState(90);
  const [checkType, setCheckType] = useState<CheckType>("safety_qa_audit");
  const [statusValue, setStatusValue] = useState<CheckStatus>("passed");
  const [periodStart, setPeriodStart] = useState("");
  const [notes, setNotes] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [checks, setChecks] = useState<OpsCheck[]>([]);
  const [alerts, setAlerts] = useState<CadenceAlerts | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadChecks = async () => {
    if (!userId) return;
    setLoading(true);
    setError("");
    try {
      const [response, cadenceResponse] = (await Promise.all([
        api.listOpsChecks(windowDays),
        api.listOpsCadenceAlerts(),
      ])) as [{ checks: OpsCheck[] }, CadenceAlerts];
      setChecks(response.checks ?? []);
      setAlerts(cadenceResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load operations checks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadChecks();
  }, [userId, windowDays]);

  if (!userId) return <Navigate to="/onboarding" replace />;

  async function submitCheck(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setStatus("");
    setError("");
    try {
      const created = (await api.createOpsCheck({
        checkType,
        status: statusValue,
        notes: notes.trim() ? notes.trim() : undefined,
        evidenceUrl: evidenceUrl.trim() ? evidenceUrl.trim() : undefined,
        periodStart: periodStart.trim() ? periodStart.trim() : undefined,
      })) as OpsCheck;
      setStatus(`Operational check logged: ${CHECK_LABELS[created.checkType]}.`);
      setNotes("");
      setEvidenceUrl("");
      await loadChecks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save operations check");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <h2>Ops readiness</h2>

      <section className="panel">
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

      <form className="panel" aria-label="Interactive form" onSubmit={submitCheck}>
        <h3>Log operational check</h3>
        <label>
          Check type
          <select value={checkType} onChange={(e) => setCheckType(e.target.value as CheckType)}>
            {Object.entries(CHECK_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Status
          <select value={statusValue} onChange={(e) => setStatusValue(e.target.value as CheckStatus)}>
            <option value="passed">Passed</option>
            <option value="needs_followup">Needs follow-up</option>
          </select>
        </label>

        <label>
          Period start (optional)
          <input
            type="date"
            value={periodStart}
            onChange={(e) => setPeriodStart(e.target.value)}
          />
        </label>

        <label>
          Notes (optional)
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={2000}
            rows={4}
            placeholder="What passed? What needs remediation?"
          />
        </label>

        <label>
          Evidence link (optional)
          <input
            type="url"
            value={evidenceUrl}
            onChange={(e) => setEvidenceUrl(e.target.value)}
            maxLength={1000}
            placeholder="https://..."
          />
        </label>

        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save operational check"}
        </button>
      </form>

      <section className="panel">
        <h3>Cadence alerts</h3>
        {!alerts ? (
          <p>Loading cadence alerts...</p>
        ) : !alerts.hasAlerts ? (
          <p className="success">Cadence healthy: no stale checks, unresolved follow-ups, or stale beta review.</p>
        ) : (
          <>
            {alerts.staleOpsChecks.length > 0 && (
              <p>
                Stale check types:{" "}
                {alerts.staleOpsChecks
                  .map((item) => `${CHECK_LABELS[item.checkType]} (${item.daysSinceLastEntry ?? "no"} days)`)
                  .join(", ")}
              </p>
            )}
            {alerts.unresolvedFollowups.count > 0 && (
              <p>
                Unresolved follow-ups: {alerts.unresolvedFollowups.count}
                {alerts.unresolvedFollowups.items.length > 0
                  ? ` (${alerts.unresolvedFollowups.items
                      .slice(0, 3)
                      .map((item) => `${CHECK_LABELS[item.checkType]} ${item.ageDays ?? "?"}d old`)
                      .join(", ")})`
                  : ""}
              </p>
            )}
            {alerts.staleBetaOpsReview.isStale && (
              <p>
                Beta ops review is stale{" "}
                {alerts.staleBetaOpsReview.weekStart
                  ? `(last ${alerts.staleBetaOpsReview.weekStart}, ${alerts.staleBetaOpsReview.daysSinceLastReview ?? "?"}d ago)`
                  : "(no review logged yet)"}.
              </p>
            )}
          </>
        )}
      </section>

      <section className="panel">
        <h3>Recent operational checks</h3>
        {loading ? (
          <p>Loading checks...</p>
        ) : checks.length === 0 ? (
          <p>No checks logged in this window.</p>
        ) : (
          <ul>
            {checks.map((check) => (
              <li key={check.id}>
                <strong>{CHECK_LABELS[check.checkType]}</strong> · {check.status} · period {check.periodStart}
                {check.notes ? (
                  <>
                    <br />
                    {check.notes}
                  </>
                ) : null}
                {check.evidenceUrl ? (
                  <>
                    <br />
                    <a href={check.evidenceUrl} target="_blank" rel="noreferrer">
                      Evidence link
                    </a>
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
