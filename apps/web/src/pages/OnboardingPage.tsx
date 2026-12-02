import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { setSession } from "../lib/session";

export function OnboardingPage() {
  const [email, setEmail] = useState("");
  const [lensMode, setLensMode] = useState<"grounded" | "esoteric">("grounded");
  const [memoryOptIn, setMemoryOptIn] = useState(false);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [birthDate, setBirthDate] = useState("");
  const [symbolicSeed, setSymbolicSeed] = useState("3");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionExpired = searchParams.get("reason") === "session-expired";

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setStatus("");
    try {
      const payload =
        birthDate.trim().length > 0
          ? { email, lensMode, memoryOptIn, disclaimerAccepted, birthDate }
          : { email, lensMode, memoryOptIn, disclaimerAccepted, symbolicSeed: Number(symbolicSeed) };
      const result = await api.onboarding(payload);
      setSession(result.userId, result.sessionToken);
      navigate("/calibrate", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Onboarding failed");
    }
  }

  async function quickStartDevUser() {
    setError("");
    setStatus("");
    try {
      const result = await api.devTestUser();
      setSession(result.userId, result.sessionToken);
      setStatus(result.reused ? "Loaded existing dev test user." : "Created new dev test user.");
      navigate("/calibrate", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Dev quick-start failed");
    }
  }

  return (
    <main>
      <h2>Onboarding</h2>
      {sessionExpired && <p className="error" role="alert">Your session expired. Please sign in again.</p>}
      <form className="panel" aria-label="Interactive form" onSubmit={onSubmit}>
        <label>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        </label>
        <label>
          Lens mode
          <select value={lensMode} onChange={(e) => setLensMode(e.target.value as "grounded" | "esoteric")}>
            <option value="grounded">Grounded</option>
            <option value="esoteric">Esoteric</option>
          </select>
        </label>
        <label>
          Birth date (optional)
          <input value={birthDate} onChange={(e) => setBirthDate(e.target.value)} type="date" />
        </label>
        <label>
          Symbolic seed (1-9)
          <input
            value={symbolicSeed}
            onChange={(e) => setSymbolicSeed(e.target.value)}
            type="number"
            min={1}
            max={9}
            required={!birthDate}
          />
        </label>
        <label className="check">
          <input checked={memoryOptIn} onChange={(e) => setMemoryOptIn(e.target.checked)} type="checkbox" />
          I opt in to Transformational Memory.
        </label>
        <label className="check">
          <input
            checked={disclaimerAccepted}
            onChange={(e) => setDisclaimerAccepted(e.target.checked)}
            type="checkbox"
            required
          />
          <span>
            I accept the <Link to="/legal/terms">Terms</Link>, <Link to="/legal/privacy">Privacy Policy</Link>, and{" "}
            <Link to="/legal/symbolic-disclaimer">Symbolic Use Disclaimer</Link>, and understand this app is symbolic
            reflection, not medical, psychological, or financial advice.
          </span>
        </label>
        <button type="submit">Complete onboarding</button>
      </form>
      <nav className="link-row" aria-label="Page links">
        <Link to="/legal/terms">Terms</Link>
        <Link to="/legal/privacy">Privacy</Link>
        <Link to="/legal/symbolic-disclaimer">Symbolic disclaimer</Link>
        <Link to="/legal/data-deletion">Data deletion policy</Link>
      </nav>

      <section className="panel">
        <h3>Development quick start</h3>
        <p>Use this only in local development to skip manual onboarding each time.</p>
        <button type="button" onClick={quickStartDevUser}>Use dev test user</button>
      </section>

      {status && <p className="success status-message" role="status">{status}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </main>
  );
}
