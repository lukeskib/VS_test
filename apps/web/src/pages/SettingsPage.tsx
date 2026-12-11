import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../lib/api";
import { getUserId } from "../lib/session";

type MemoryResponse = {
  memoryOptIn: boolean;
  lensMode: "grounded" | "esoteric";
};

export function SettingsPage() {
  const userId = getUserId();
  const [memoryOptIn, setMemoryOptIn] = useState(false);
  const [lensMode, setLensMode] = useState<"grounded" | "esoteric">("grounded");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return;
    api.getMemory()
      .then((data) => {
        const parsed = data as MemoryResponse;
        setMemoryOptIn(Boolean(parsed.memoryOptIn));
        setLensMode(parsed.lensMode ?? "grounded");
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load settings"));
  }, [userId]);

  if (!userId) return <Navigate to="/onboarding" replace />;

  async function saveSettings(next: { memoryOptIn?: boolean; lensMode?: "grounded" | "esoteric" }) {
    setStatus("");
    setError("");
    try {
      const response = (await api.updateMemorySettings(next)) as MemoryResponse;
      setMemoryOptIn(response.memoryOptIn);
      setLensMode(response.lensMode);
      setStatus("Settings updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update settings");
    }
  }

  return (
    <main>
      <h2>Settings</h2>

      <section className="panel">
        <h3>Experience controls</h3>
        <label>
          Lens mode
          <select
            value={lensMode}
            onChange={(e) => {
              const next = e.target.value as "grounded" | "esoteric";
              setLensMode(next);
              void saveSettings({ lensMode: next });
            }}
          >
            <option value="grounded">Grounded</option>
            <option value="esoteric">Esoteric</option>
          </select>
        </label>

        <label className="check">
          <input
            type="checkbox"
            checked={memoryOptIn}
            onChange={(e) => {
              const next = e.target.checked;
              setMemoryOptIn(next);
              void saveSettings({ memoryOptIn: next });
            }}
          />
          Enable Transformational Memory
        </label>
      </section>

      {status && <p className="success status-message" role="status">{status}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      <section className="panel">
        <h3>Navigation</h3>
        <nav className="link-row" aria-label="Core page links">
          <Link to="/today">Back to today</Link>
          <Link to="/privacy-memory">Privacy & memory vault</Link>
          <Link to="/vault">Constellation vault</Link>
          <Link to="/meditation">Signature meditation</Link>
          <Link to="/rituals">Ritual library</Link>
          <Link to="/manifestation">Manifestation session</Link>
          <Link to="/milestones">Milestone archive</Link>
          <Link to="/weekly-review">Weekly review</Link>
          <Link to="/analytics">Analytics dashboard</Link>
        </nav>
        <h4>Dev communication forms</h4>
        <nav className="link-row" aria-label="Dev communication form links">
          <Link to="/support">Support & triage</Link>
          <Link to="/ops-readiness">Ops readiness</Link>
          <Link to="/beta-ops">Beta operations</Link>
          <Link to="/launch-readiness">Launch readiness gate</Link>
        </nav>
        <h4>Policy</h4>
        <nav className="link-row" aria-label="Policy links">
          <Link to="/legal/terms">Terms</Link>
          <Link to="/legal/privacy">Privacy policy</Link>
          <Link to="/legal/symbolic-disclaimer">Symbolic disclaimer</Link>
          <Link to="/legal/data-deletion">Data deletion policy</Link>
        </nav>
      </section>
    </main>
  );
}
