import { Link } from "react-router-dom";

export function TermsPage() {
  return (
    <main>
      <h2>Terms of Service (beta draft)</h2>
      <section className="panel">
        <p>
          PSIRUK is a reflective wellness application. It provides symbolic guidance, journaling prompts, and
          behavior-change coaching tools.
        </p>
        <ul>
          <li>This service is not medical, psychiatric, legal, or financial advice.</li>
          <li>You are responsible for choices and actions you take based on app output.</li>
          <li>You must not use the app to harass, abuse, or manipulate others.</li>
          <li>During beta, features may change and uptime is not guaranteed.</li>
        </ul>
        <p>
          If you are in immediate danger or crisis, contact local emergency services. For non-US regions, use{" "}
          <a href="https://findahelpline.com" target="_blank" rel="noreferrer">
            findahelpline.com
          </a>
          .
        </p>
      </section>

      <nav className="link-row" aria-label="Page links">
        <Link to="/onboarding">Back to onboarding</Link>
        <Link to="/legal/privacy">Privacy policy</Link>
      </nav>
    </main>
  );
}
