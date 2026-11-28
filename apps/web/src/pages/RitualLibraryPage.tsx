import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../lib/api";
import { getUserId } from "../lib/session";

type Ritual = {
  key: string;
  title: string;
  theme: string;
  durationMinutes: number;
  description: string;
  steps: string[];
};

export function RitualLibraryPage() {
  const userId = getUserId();
  const [rituals, setRituals] = useState<Ritual[]>([]);
  const [activeSessionId, setActiveSessionId] = useState("");
  const [activeRitual, setActiveRitual] = useState<Ritual | null>(null);
  const [intent, setIntent] = useState("");
  const [reflection, setReflection] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return;
    api.listRitualLibrary()
      .then((data) => {
        const parsed = data as { rituals: Ritual[] };
        setRituals(parsed.rituals ?? []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load rituals"));
  }, [userId]);

  if (!userId) return <Navigate to="/onboarding" replace />;

  async function startRitual(ritual: Ritual) {
    setStatus("");
    setError("");
    try {
      const response = (await api.startRitual(ritual.key, { intent: intent.trim() || undefined })) as {
        ritualSessionId: string;
        ritual: Ritual;
      };
      setActiveSessionId(response.ritualSessionId);
      setActiveRitual(response.ritual);
      setStatus(`Started "${response.ritual.title}". Complete it below when ready.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start ritual");
    }
  }

  async function completeActiveRitual() {
    if (!activeSessionId) return;
    setStatus("");
    setError("");
    try {
      await api.completeRitual({
        ritualSessionId: activeSessionId,
        reflection: reflection.trim() || undefined,
      });
      setStatus("Ritual marked complete.");
      setReflection("");
      setActiveSessionId("");
      setActiveRitual(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to complete ritual");
    }
  }

  return (
    <main>
      <h2>Ritual library</h2>

      <section className="panel">
        <label>
          Optional intention before starting
          <input
            value={intent}
            onChange={(e) => setIntent(e.target.value)}
            placeholder="Example: Regulate before hard conversation"
          />
        </label>
      </section>

      <section className="panel">
        <h3>Available rituals</h3>
        {rituals.length === 0 ? (
          <p>No rituals available.</p>
        ) : (
          <ul>
            {rituals.map((ritual) => (
              <li key={ritual.key}>
                <strong>{ritual.title}</strong> ({ritual.durationMinutes} min) — {ritual.description}{" "}
                <button type="button" onClick={() => void startRitual(ritual)}>
                  Start
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {activeRitual && (
        <section className="panel">
          <h3>Active ritual: {activeRitual.title}</h3>
          <ol>
            {activeRitual.steps.map((step, idx) => (
              <li key={`${activeRitual.key}-${idx}`}>{step}</li>
            ))}
          </ol>
          <label>
            Optional reflection
            <textarea
              rows={3}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="What shifted during this ritual?"
            />
          </label>
          <button type="button" onClick={completeActiveRitual}>
            Mark ritual complete
          </button>
        </section>
      )}

      {status && <p className="success status-message" role="status">{status}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      <nav className="link-row" aria-label="Page links">
        <Link to="/today">Back to today</Link>
        <Link to="/manifestation">Manifestation session</Link>
      </nav>
    </main>
  );
}
