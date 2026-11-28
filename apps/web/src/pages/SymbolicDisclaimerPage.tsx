import { Link } from "react-router-dom";

export function SymbolicDisclaimerPage() {
  return (
    <main>
      <h2>Symbolic Use Disclaimer</h2>
      <section className="panel">
        <p>
          The esoteric elements in PSIRUK (nodes, tormentors, ritual language, manifestation framing) are symbolic
          reflection tools.
        </p>
        <ul>
          <li>They are not deterministic predictions or guarantees.</li>
          <li>They are not substitutes for licensed mental-health or medical care.</li>
          <li>Grounded mode is available for practical, plain-language reflection.</li>
          <li>You should use output as prompts for discernment, not certainty.</li>
        </ul>
      </section>

      <nav className="link-row" aria-label="Page links">
        <Link to="/onboarding">Back to onboarding</Link>
        <Link to="/legal/terms">Terms</Link>
      </nav>
    </main>
  );
}
