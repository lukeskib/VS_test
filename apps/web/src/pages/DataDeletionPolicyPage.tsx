import { Link } from "react-router-dom";

export function DataDeletionPolicyPage() {
  return (
    <main>
      <h2>Data Deletion Policy</h2>
      <section className="panel">
        <p>
          You can request full account purge from the Privacy & Memory Vault. Purge removes user-linked records,
          including check-ins, rituals, actions, memory themes, and milestones.
        </p>
        <p>
          Target deletion service level: within 24 hours for operational systems in beta. Analytics may persist only in
          de-identified aggregate reporting where legally permitted.
        </p>
        <p>
          If you cannot access your account, contact support and include your account email plus a deletion request
          statement.
        </p>
      </section>

      <nav className="link-row" aria-label="Page links">
        <Link to="/onboarding">Back to onboarding</Link>
        <Link to="/legal/privacy">Privacy policy</Link>
      </nav>
    </main>
  );
}
