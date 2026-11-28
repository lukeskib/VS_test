import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../lib/api";
import { getUserId } from "../lib/session";

type Session = {
  id: string;
  desire: string;
  underlyingFear: string | null;
  manifestationScript: string;
  affirmation: string;
  identityShift: string;
  createdAt: string;
};

type Action = { id: string; actionText: string; status: "pending" | "completed" | "skipped" };

export function ManifestationPage() {
  const userId = getUserId();
  const [desire, setDesire] = useState("");
  const [underlyingFear, setUnderlyingFear] = useState("");
  const [created, setCreated] = useState<{
    manifestationScript: string;
    affirmation: string;
    identityShift: string;
    actions: Action[];
  } | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadSessions = async () => {
    try {
      const response = (await api.listManifestations()) as { sessions: Session[] };
      setSessions(response.sessions ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load manifestation sessions");
    }
  };

  useEffect(() => {
    if (!userId) return;
    void loadSessions();
  }, [userId]);

  if (!userId) return <Navigate to="/onboarding" replace />;

  async function createSession(event: FormEvent) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const response = (await api.createManifestation({
        desire,
        underlyingFear: underlyingFear.trim() || undefined,
      })) as {
        manifestationScript: string;
        affirmation: string;
        identityShift: string;
        actions: Action[];
      };
      setCreated({
        manifestationScript: response.manifestationScript,
        affirmation: response.affirmation,
        identityShift: response.identityShift,
        actions: response.actions ?? [],
      });
      setDesire("");
      setUnderlyingFear("");
      await loadSessions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create manifestation session");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main>
      <h2>Manifestation session</h2>
      <form className="panel" aria-label="Interactive form" onSubmit={createSession}>
        <label>
          Desired outcome
          <textarea
            rows={3}
            value={desire}
            onChange={(e) => setDesire(e.target.value)}
            placeholder="Describe what you want to embody or create."
            required
          />
        </label>
        <label>
          Underlying fear (optional)
          <textarea
            rows={2}
            value={underlyingFear}
            onChange={(e) => setUnderlyingFear(e.target.value)}
            placeholder="What fear usually pulls you out of alignment?"
          />
        </label>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating session..." : "Create manifestation session"}
        </button>
      </form>

      {created && (
        <section className="panel">
          <h3>Your current manifestation script</h3>
          <p>{created.manifestationScript}</p>
          <p><strong>Affirmation:</strong> {created.affirmation}</p>
          <p><strong>Identity shift:</strong> {created.identityShift}</p>
          {created.actions.length > 0 && (
            <>
              <h4>Aligned actions</h4>
              <ul>
                {created.actions.map((a) => (
                  <li key={a.id}>{a.actionText}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      <section className="panel">
        <h3>Recent manifestation sessions</h3>
        {sessions.length === 0 ? (
          <p>No sessions yet.</p>
        ) : (
          <ul>
            {sessions.map((session) => (
              <li key={session.id}>
                <strong>{session.desire}</strong> ({new Date(session.createdAt).toLocaleDateString()})
              </li>
            ))}
          </ul>
        )}
      </section>

      {error && <p className="error" role="alert">{error}</p>}

      <nav className="link-row" aria-label="Page links">
        <Link to="/today">Back to today</Link>
        <Link to="/weekly-review">Weekly review</Link>
      </nav>
    </main>
  );
}
