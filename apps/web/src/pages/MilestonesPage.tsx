import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../lib/api";
import { getUserId } from "../lib/session";

type Milestone = {
  id: string;
  title: string;
  insight: string | null;
  createdAt: string;
};

export function MilestonesPage() {
  const userId = getUserId();
  const [title, setTitle] = useState("");
  const [insight, setInsight] = useState("");
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const loadMilestones = async () => {
    try {
      const response = (await api.listMilestones()) as { milestones: Milestone[] };
      setMilestones(response.milestones ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load milestones");
    }
  };

  useEffect(() => {
    if (!userId) return;
    void loadMilestones();
  }, [userId]);

  if (!userId) return <Navigate to="/onboarding" replace />;

  async function addMilestone(event: FormEvent) {
    event.preventDefault();
    setStatus("");
    setError("");
    try {
      await api.createMilestone({
        title,
        insight: insight.trim() || undefined,
      });
      setTitle("");
      setInsight("");
      setStatus("Milestone saved.");
      await loadMilestones();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save milestone");
    }
  }

  return (
    <main>
      <h2>Milestone archive</h2>

      <form className="panel" aria-label="Interactive form" onSubmit={addMilestone}>
        <label>
          Milestone title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Example: Completed my first aligned action streak"
            required
          />
        </label>
        <label>
          Optional insight
          <textarea
            rows={3}
            value={insight}
            onChange={(e) => setInsight(e.target.value)}
            placeholder="What changed in your identity or behavior?"
          />
        </label>
        <button type="submit">Save milestone</button>
      </form>

      <section className="panel">
        <h3>Recent milestones</h3>
        {milestones.length === 0 ? (
          <p>No milestones logged yet.</p>
        ) : (
          <ul>
            {milestones.map((milestone) => (
              <li key={milestone.id}>
                <strong>{milestone.title}</strong> ({new Date(milestone.createdAt).toLocaleDateString()})
                {milestone.insight && <p>{milestone.insight}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      {status && <p className="success status-message" role="status">{status}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      <nav className="link-row" aria-label="Page links">
        <Link to="/today">Back to today</Link>
        <Link to="/weekly-review">Weekly review</Link>
      </nav>
    </main>
  );
}
