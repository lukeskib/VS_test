import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../lib/api";
import { getUserId } from "../lib/session";

type AnalyticsSummary = {
  windowDays: number;
  engagement: {
    totalCheckins: number;
    averageIntensity: number;
    highIntensityDays: number;
    totalRitualsCompleted: number;
  };
  actions: {
    pending: number;
    completed: number;
    skipped: number;
  };
  trends: Array<{
    day: string;
    checkins: number;
    coachMessages: number;
    ritualsCompleted: number;
    actionUpdates: number;
  }>;
  safety: {
    tier1Count: number;
    tier2Count: number;
    lastTier2At: string | null;
  };
  weeklyLoop: {
    reviewViews: number;
    completionRate: number;
  };
  northStar: {
    weeklySovereignLoopCompletionRate: number;
    weeksObserved: number;
    weeksCompleted: number;
  };
  retention: {
    daysSinceOnboarding: number;
    d7Eligible: boolean;
    d30Eligible: boolean;
    d7Retained: boolean;
    d30Retained: boolean;
  };
  topTormentors: Array<{ tormentor: number; occurrences: number }>;
};

const WINDOW_OPTIONS = [7, 14, 30, 60, 90];

export function AnalyticsPage() {
  const userId = getUserId();
  const [windowDays, setWindowDays] = useState(30);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return;
    setError("");
    setLoading(true);
    api.analyticsSummary(windowDays)
      .then((data) => setSummary(data as AnalyticsSummary))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load analytics"))
      .finally(() => setLoading(false));
  }, [userId, windowDays]);

  if (!userId) return <Navigate to="/onboarding" replace />;

  return (
    <main>
      <h2>Analytics dashboard</h2>
      <section className="panel">
        <label>
          Time window
          <select value={windowDays} onChange={(e) => setWindowDays(Number(e.target.value))}>
            {WINDOW_OPTIONS.map((days) => (
              <option key={days} value={days}>
                Last {days} days
              </option>
            ))}
          </select>
        </label>
      </section>

      {loading && <p>Loading analytics...</p>}
      {summary && (
        <>
          <section className="panel">
            <h3>Engagement</h3>
            <p>Total check-ins: {summary.engagement.totalCheckins}</p>
            <p>Average intensity: {summary.engagement.averageIntensity.toFixed(1)}</p>
            <p>High-intensity days: {summary.engagement.highIntensityDays}</p>
            <p>Rituals completed: {summary.engagement.totalRitualsCompleted}</p>
          </section>

          <section className="panel">
            <h3>Action status mix</h3>
            <p>Pending: {summary.actions.pending}</p>
            <p>Completed: {summary.actions.completed}</p>
            <p>Skipped: {summary.actions.skipped}</p>
          </section>

          <section className="panel">
            <h3>Safety snapshot</h3>
            <p>Tier-1 interventions: {summary.safety.tier1Count}</p>
            <p>Tier-2 interventions: {summary.safety.tier2Count}</p>
            <p>Last Tier-2 timestamp: {summary.safety.lastTier2At ?? "None"}</p>
          </section>

          <section className="panel">
            <h3>Weekly loop</h3>
            <p>Review views: {summary.weeklyLoop.reviewViews}</p>
            <p>Loop completion rate: {Math.round(summary.weeklyLoop.completionRate * 100)}%</p>
          </section>

          <section className="panel">
            <h3>North star</h3>
            <p>
              Weekly Sovereign Loop Completion:{" "}
              {Math.round(summary.northStar.weeklySovereignLoopCompletionRate * 100)}%
            </p>
            <p>
              Completed weeks: {summary.northStar.weeksCompleted} / {summary.northStar.weeksObserved}
            </p>
          </section>

          <section className="panel">
            <h3>Retention checkpoints</h3>
            <p>Days since onboarding: {summary.retention.daysSinceOnboarding}</p>
            <p>
              D7 retention:{" "}
              {summary.retention.d7Eligible ? (summary.retention.d7Retained ? "Retained" : "Not retained") : "Not eligible yet"}
            </p>
            <p>
              D30 retention:{" "}
              {summary.retention.d30Eligible
                ? (summary.retention.d30Retained ? "Retained" : "Not retained")
                : "Not eligible yet"}
            </p>
          </section>

          <section className="panel">
            <h3>Top tormentors</h3>
            {summary.topTormentors.length === 0 ? (
              <p>No tormentor patterns captured in this window.</p>
            ) : (
              <ul>
                {summary.topTormentors.map((row) => (
                  <li key={row.tormentor}>
                    Tormentor {row.tormentor}: {row.occurrences}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel">
            <h3>Daily trend series</h3>
            {summary.trends.length === 0 ? (
              <p>No activity for this window.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table>
                  <thead>
                    <tr>
                      <th>Day</th>
                      <th>Check-ins</th>
                      <th>Coach msgs</th>
                      <th>Rituals</th>
                      <th>Action updates</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.trends.map((row) => (
                      <tr key={row.day}>
                        <td>{row.day}</td>
                        <td>{row.checkins}</td>
                        <td>{row.coachMessages}</td>
                        <td>{row.ritualsCompleted}</td>
                        <td>{row.actionUpdates}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {error && <p className="error" role="alert">{error}</p>}

      <nav className="link-row" aria-label="Page links">
        <Link to="/today">Back to today</Link>
        <Link to="/weekly-review">Weekly review</Link>
      </nav>
    </main>
  );
}
