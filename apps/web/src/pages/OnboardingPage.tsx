import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { setSession } from "../lib/session";

type AuthMode = "signin" | "create";

export function OnboardingPage() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [lensMode, setLensMode] = useState<"grounded" | "esoteric">("grounded");
  const [memoryOptIn, setMemoryOptIn] = useState(false);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [birthDate, setBirthDate] = useState("");
  const [symbolicSeed, setSymbolicSeed] = useState("3");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const navigate = useNavigate();
  const sessionExpired = searchParams.get("reason") === "session-expired";

  function switchMode(next: AuthMode) {
    setMode(next);
    setError("");
    setStatus("");
    setPassword("");
  }

  async function onSignIn(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setStatus("");
    try {
      const result = await api.login({ email: email.trim(), password });
      setSession(result.userId, result.sessionToken);
      navigate("/today", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function onCreateAccount(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setStatus("");
    try {
      const payload =
        birthDate.trim().length > 0
          ? {
              email: email.trim(),
              password,
              lensMode,
              memoryOptIn,
              disclaimerAccepted,
              birthDate,
            }
          : {
              email: email.trim(),
              password,
              lensMode,
              memoryOptIn,
              disclaimerAccepted,
              symbolicSeed: Number(symbolicSeed),
            };
      const result = await api.onboarding(payload);
      setSession(result.userId, result.sessionToken);
      navigate("/calibrate", { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setMode("signin");
        setPassword("");
        setStatus("That email already has an account. Sign in below.");
      } else {
        setError(err instanceof Error ? err.message : "Account creation failed");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function quickStartDevUser() {
    setSubmitting(true);
    setError("");
    setStatus("");
    try {
      const result = await api.devTestUser();
      setSession(result.userId, result.sessionToken);
      navigate("/calibrate", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Dev quick-start failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <h2>Welcome to PSIRUK</h2>
      {sessionExpired && (
        <p className="error" role="alert">Your session expired. Sign in again to continue.</p>
      )}
      {status && <p className="success status-message" role="status">{status}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      <div className="link-row" role="group" aria-label="Authentication mode">
        <button
          type="button"
          className={`auth-mode-button ${mode === "signin" ? "is-selected" : ""}`}
          onClick={() => switchMode("signin")}
          aria-pressed={mode === "signin"}
        >
          Sign in
        </button>
        <button
          type="button"
          className={`auth-mode-button ${mode === "create" ? "is-selected" : ""}`}
          onClick={() => switchMode("create")}
          aria-pressed={mode === "create"}
        >
          Create account
        </button>
      </div>

      {mode === "signin" ? (
        <form className="panel" aria-label="Sign in form" onSubmit={onSignIn}>
          <h3>Sign in</h3>
          <label>
            Email
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              autoComplete="email"
              required
            />
          </label>
          <label>
            Password
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign in"}
          </button>
          <p className="session-expiry">
            Need access help? Password recovery is support-assisted during private beta; contact the PSIRUK
            administrator.
          </p>
        </form>
      ) : (
        <form className="panel" aria-label="Create account form" onSubmit={onCreateAccount}>
          <h3>Create account</h3>
          <label>
            Email
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              autoComplete="email"
              required
            />
          </label>
          <label>
            Password (10 characters or more)
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              autoComplete="new-password"
              minLength={10}
              maxLength={128}
              required
            />
          </label>
          <label>
            Lens mode
            <select value={lensMode} onChange={(event) => setLensMode(event.target.value as "grounded" | "esoteric")}>
              <option value="grounded">Grounded</option>
              <option value="esoteric">Esoteric</option>
            </select>
          </label>
          <label>
            Birth date (optional)
            <input value={birthDate} onChange={(event) => setBirthDate(event.target.value)} type="date" />
          </label>
          <label>
            Symbolic seed (1-9)
            <input
              value={symbolicSeed}
              onChange={(event) => setSymbolicSeed(event.target.value)}
              type="number"
              min={1}
              max={9}
              required={!birthDate}
            />
          </label>
          <label className="check">
            <input
              checked={memoryOptIn}
              onChange={(event) => setMemoryOptIn(event.target.checked)}
              type="checkbox"
            />
            I opt in to Transformational Memory.
          </label>
          <label className="check">
            <input
              checked={disclaimerAccepted}
              onChange={(event) => setDisclaimerAccepted(event.target.checked)}
              type="checkbox"
              required
            />
            <span>
              I accept the <Link to="/legal/terms">Terms</Link>,{" "}
              <Link to="/legal/privacy">Privacy Policy</Link>, and{" "}
              <Link to="/legal/symbolic-disclaimer">Symbolic Use Disclaimer</Link>, and understand this app is symbolic
              reflection, not medical, psychological, or financial advice.
            </span>
          </label>
          <button type="submit" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>
      )}

      <nav className="link-row" aria-label="Policy links">
        <Link to="/legal/terms">Terms</Link>
        <Link to="/legal/privacy">Privacy</Link>
        <Link to="/legal/symbolic-disclaimer">Symbolic disclaimer</Link>
        <Link to="/legal/data-deletion">Data deletion policy</Link>
      </nav>

      {import.meta.env.DEV && (
        <section className="panel">
          <h3>Development quick start</h3>
          <p>Use only in local development.</p>
          <button type="button" onClick={quickStartDevUser} disabled={submitting}>Use dev test user</button>
        </section>
      )}
    </main>
  );
}
