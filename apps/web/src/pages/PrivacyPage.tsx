import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { clearSession, getUserId } from "../lib/session";

type Theme = { id: string; themeCategory: string; summary: string; active: boolean };

type MemoryResponse = {
  memoryOptIn: boolean;
  lensMode: "grounded" | "esoteric";
  themes: Theme[];
};

export function PrivacyPage() {
  const userId = getUserId();
  const [themes, setThemes] = useState<Theme[]>([]);
  const [memoryOptIn, setMemoryOptIn] = useState(false);
  const [lensMode, setLensMode] = useState<"grounded" | "esoteric">("grounded");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const loadSettingsAndThemes = () => {
    if (!userId) return;
    api.getMemory()
      .then((data) => {
        const parsed = data as MemoryResponse;
        setThemes(parsed.themes ?? []);
        setMemoryOptIn(Boolean(parsed.memoryOptIn));
        setLensMode(parsed.lensMode ?? "grounded");
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load memory"));
  };

  useEffect(loadSettingsAndThemes, [userId]);

  if (!userId) return <Navigate to="/onboarding" replace />;

  async function saveSettings(next: { memoryOptIn?: boolean; lensMode?: "grounded" | "esoteric" }) {
    setStatus("");
    setError("");
    try {
      const response = (await api.updateMemorySettings({ ...next })) as {
        memoryOptIn: boolean;
        lensMode: "grounded" | "esoteric";
      };
      setMemoryOptIn(response.memoryOptIn);
      setLensMode(response.lensMode);
      setStatus("Settings updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update settings");
    }
  }

  async function purgeAll() {
    setStatus("");
    setError("");
    const confirmed = window.confirm("Purge all stored data for this account? This cannot be undone.");
    if (!confirmed) return;
    try {
      await api.purgeMemory();
      clearSession();
      setThemes([]);
      setStatus("All memory, check-ins, actions, and ritual records were purged. Redirecting to onboarding...");
      navigate("/onboarding", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Purge failed");
    }
  }

  async function logoutAllSessions() {
    setStatus("");
    setError("");
    const confirmed = window.confirm("Logout all active sessions for this account?");
    if (!confirmed) return;
    try {
      const result = await api.logoutAll();
      clearSession();
      setStatus(`Revoked ${result.revokedSessions} session(s). Redirecting to onboarding...`);
      navigate("/onboarding", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to logout all sessions");
    }
  }

  return (
    <main>
      <h2>Privacy & memory vault</h2>

      <section className="panel">
        <h3>Controls</h3>
        <label className="check">
          <input
            checked={memoryOptIn}
            onChange={(e) => {
              const next = e.target.checked;
              setMemoryOptIn(next);
              void saveSettings({ memoryOptIn: next });
            }}
            type="checkbox"
          />
          Enable Transformational Memory
        </label>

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
      </section>

      <section className="panel">
        <h3>Stored themes</h3>
        {themes.length === 0 ? (
          <p>No memory themes currently stored.</p>
        ) : (
          <ul>
            {themes.map((theme) => (
              <li key={theme.id}>
                <strong>{theme.themeCategory}:</strong> {theme.summary}
              </li>
            ))}
          </ul>
        )}
        <button type="button" onClick={purgeAll}>
          Purge all data
        </button>
        <button type="button" onClick={logoutAllSessions}>
          Logout all sessions
        </button>
        {status && <p className="success status-message" role="status">{status}</p>}
      </section>

      {error && <p className="error" role="alert">{error}</p>}
      <Link to="/today">Back to today</Link>
      <nav className="link-row" aria-label="Page links">
        <Link to="/legal/privacy">Privacy policy</Link>
        <Link to="/legal/data-deletion">Data deletion policy</Link>
      </nav>
    </main>
  );
}
