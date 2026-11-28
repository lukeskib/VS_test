import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../lib/api";
import { getUserId } from "../lib/session";

type Review = {
  windowDays: number;
  totalCheckins: number;
  completedActions: number;
  totalActions: number;
  actionCompletionRate: number;
  averageIntensity: number;
  highIntensityDays: number;
  dominantNode?: number;
  recurringTormentors: Array<{ tormentor: number; occurrences: number }>;
  topReframes: Array<{ reframe: string; occurrences: number }>;
  activeThemeCategories: Array<{ category: string; occurrences: number }>;
  recommendations: {
    focus: string;
    ritual: string;
    action: string;
    reframe: string;
  };
  weeklySovereignLoopCompleted: boolean;
  encouragement: string;
};

export function WeeklyReviewPage() {
  const userId = getUserId();
  const [review, setReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    api.weeklyReview()
      .then((data) => setReview(data as Review))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load review"))
      .finally(() => setLoading(false));
  }, [userId]);

  if (!userId) return <Navigate to="/onboarding" replace />;

  return (
    <main>
      <h2>Weekly review</h2>
      {loading && <p>Loading weekly review...</p>}
      {review && (
        <section className="panel">
          <p>Check-ins (7d): {review.totalCheckins}</p>
          <p>Completed actions: {review.completedActions} / {review.totalActions}</p>
          <p>Action completion rate: {Math.round(review.actionCompletionRate * 100)}%</p>
          <p>Average intensity: {review.averageIntensity.toFixed(1)}</p>
          <p>High-intensity days: {review.highIntensityDays}</p>
          <p>Dominant node: {review.dominantNode ?? "N/A"}</p>
          <p>Weekly sovereign loop: {review.weeklySovereignLoopCompleted ? "Completed" : "Not completed yet"}</p>

          {review.recurringTormentors.length > 0 && (
            <>
              <h3>Recurring tormentor patterns</h3>
              <ul>
                {review.recurringTormentors.map((t) => (
                  <li key={t.tormentor}>Tormentor {t.tormentor}: {t.occurrences} occurrence(s)</li>
                ))}
              </ul>
            </>
          )}

          {review.topReframes.length > 0 && (
            <>
              <h3>Top reframes this week</h3>
              <ul>
                {review.topReframes.map((r, idx) => (
                  <li key={`${idx}-${r.reframe.slice(0, 12)}`}>
                    {r.reframe} ({r.occurrences})
                  </li>
                ))}
              </ul>
            </>
          )}

          {review.activeThemeCategories.length > 0 && (
            <>
              <h3>Active memory themes</h3>
              <ul>
                {review.activeThemeCategories.map((t) => (
                  <li key={t.category}>
                    {t.category}: {t.occurrences}
                  </li>
                ))}
              </ul>
            </>
          )}

          <h3>Weekly recommendation</h3>
          <p><strong>Focus:</strong> {review.recommendations.focus}</p>
          <p><strong>Ritual:</strong> {review.recommendations.ritual}</p>
          <p><strong>Action:</strong> {review.recommendations.action}</p>
          <p><strong>Anchor reframe:</strong> {review.recommendations.reframe}</p>

          <p>{review.encouragement}</p>
        </section>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <nav className="link-row" aria-label="Page links">
        <Link to="/today">Back to today</Link>
        <Link to="/analytics">Analytics dashboard</Link>
      </nav>
    </main>
  );
}
