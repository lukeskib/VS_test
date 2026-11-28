import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../lib/api";
import { getUserId } from "../lib/session";

type TopPriority = "safety" | "clarity" | "retention" | "polish";

type BetaOpsReview = {
  id: string;
  weekStart: string;
  invitedUsers: number;
  activeUsers: number;
  surveyResponses: number;
  interviewsCompleted: number;
  topPriority: TopPriority;
  notes: string | null;
  createdAt: string;
};

const WINDOW_OPTIONS = [30, 60, 90, 180, 365];

export function BetaOpsPage() {
  const userId = getUserId();
  const [windowDays, setWindowDays] = useState(90);
  const [weekStart, setWeekStart] = useState("");
  const [invitedUsers, setInvitedUsers] = useState(100);
  const [activeUsers, setActiveUsers] = useState(0);
  const [surveyResponses, setSurveyResponses] = useState(0);
  const [interviewsCompleted, setInterviewsCompleted] = useState(0);
  const [topPriority, setTopPriority] = useState<TopPriority>("safety");
  const [notes, setNotes] = useState("");
  const [reviews, setReviews] = useState<BetaOpsReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const loadReviews = async () => {
    if (!userId) return;
    setLoading(true);
    setError("");
    try {
      const response = (await api.listBetaOpsReviews(windowDays)) as { reviews: BetaOpsReview[] };
      setReviews(response.reviews ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load beta operations reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadReviews();
  }, [userId, windowDays]);

  if (!userId) return <Navigate to="/onboarding" replace />;

  async function submitReview(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setStatus("");
    setError("");
    try {
      const created = (await api.createBetaOpsReview({
        weekStart,
        invitedUsers,
        activeUsers,
        surveyResponses,
        interviewsCompleted,
        topPriority,
        notes: notes.trim() ? notes.trim() : undefined,
      })) as BetaOpsReview;
      setStatus(`Beta ops review logged for week ${created.weekStart}.`);
      setNotes("");
      await loadReviews();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save beta operations review");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <h2>Beta operations</h2>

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

      <form className="panel" aria-label="Interactive form" onSubmit={submitReview}>
        <h3>Log weekly beta ops review</h3>
        <label>
          Week start
          <input type="date" value={weekStart} onChange={(e) => setWeekStart(e.target.value)} required />
        </label>

        <label>
          Invited users
          <input type="number" min={0} value={invitedUsers} onChange={(e) => setInvitedUsers(Number(e.target.value))} required />
        </label>

        <label>
          Active users
          <input type="number" min={0} value={activeUsers} onChange={(e) => setActiveUsers(Number(e.target.value))} required />
        </label>

        <label>
          Survey responses
          <input
            type="number"
            min={0}
            value={surveyResponses}
            onChange={(e) => setSurveyResponses(Number(e.target.value))}
            required
          />
        </label>

        <label>
          Interviews completed
          <input
            type="number"
            min={0}
            value={interviewsCompleted}
            onChange={(e) => setInterviewsCompleted(Number(e.target.value))}
            required
          />
        </label>

        <label>
          Top priority
          <select value={topPriority} onChange={(e) => setTopPriority(e.target.value as TopPriority)}>
            <option value="safety">Safety</option>
            <option value="clarity">Clarity</option>
            <option value="retention">Retention</option>
            <option value="polish">Polish</option>
          </select>
        </label>

        <label>
          Notes (optional)
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} maxLength={3000} />
        </label>

        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save beta ops review"}
        </button>
      </form>

      <section className="panel">
        <h3>Recent beta ops reviews</h3>
        {loading ? (
          <p>Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p>No reviews logged in this window.</p>
        ) : (
          <ul>
            {reviews.map((review) => (
              <li key={review.id}>
                <strong>Week {review.weekStart}</strong> · invited {review.invitedUsers} · active {review.activeUsers} ·
                surveys {review.surveyResponses} · interviews {review.interviewsCompleted} · priority {review.topPriority}
                {review.notes ? (
                  <>
                    <br />
                    {review.notes}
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
