import { Link } from "react-router-dom";

export function PrivacyPolicyPage() {
  return (
    <main>
      <h2>Privacy Policy (beta draft)</h2>
      <section className="panel">
        <p>We collect only the data required to provide your coaching experience and improve product safety.</p>
        <ul>
          <li>Account data: email, consent state, lens mode, memory preference.</li>
          <li>Session data: check-ins, ritual usage, actions, reviews, milestones, manifestation logs.</li>
          <li>Operational analytics: product events for reliability, retention, and safety quality.</li>
        </ul>
        <p>
          Sensitive profile fields (such as birth date) are encrypted at rest. You can disable memory and request full
          purge from the Privacy & Memory Vault.
        </p>
        <p>
          We do not sell personal data. Access is limited to authorized operators for support, safety review, and
          platform reliability.
        </p>
      </section>

      <nav className="link-row" aria-label="Page links">
        <Link to="/onboarding">Back to onboarding</Link>
        <Link to="/legal/data-deletion">Data deletion policy</Link>
      </nav>
    </main>
  );
}
