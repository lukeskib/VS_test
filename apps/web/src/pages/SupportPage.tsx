import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../lib/api";
import { getUserId } from "../lib/session";

type TicketCategory = "bug" | "safety" | "privacy" | "content" | "other";
type TicketPriority = "normal" | "urgent";

type SupportTicket = {
  id: string;
  category: TicketCategory;
  priority: TicketPriority;
  subject: string;
  details: string;
  triageStatus: "new" | "triaged" | "resolved" | "closed";
  slaTargetHours: number;
  createdAt: string;
};

const CATEGORY_LABELS: Record<TicketCategory, string> = {
  bug: "Bug",
  safety: "Safety",
  privacy: "Privacy",
  content: "Content quality",
  other: "Other",
};

export function SupportPage() {
  const userId = getUserId();
  const [category, setCategory] = useState<TicketCategory>("bug");
  const [priority, setPriority] = useState<TicketPriority>("normal");
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadTickets = async () => {
    if (!userId) return;
    setLoading(true);
    setError("");
    try {
      const response = (await api.listSupportTickets()) as { tickets: SupportTicket[] };
      setTickets(response.tickets ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load support tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadTickets();
  }, [userId]);

  if (!userId) return <Navigate to="/onboarding" replace />;

  async function submitTicket(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setStatus("");
    setError("");
    try {
      const created = (await api.createSupportTicket({ category, priority, subject, details })) as SupportTicket;
      setStatus(`Support ticket submitted. SLA target: ${created.slaTargetHours} hour(s).`);
      setSubject("");
      setDetails("");
      await loadTickets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit support ticket");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <h2>Support & triage</h2>

      <section className="panel">
        <p>Report issues by category so we can route them with the right SLA and review workflow.</p>
      </section>

      <form className="panel" aria-label="Interactive form" onSubmit={submitTicket}>
        <label>
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value as TicketCategory)}>
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Priority
          <select value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)}>
            <option value="normal">Normal</option>
            <option value="urgent">Urgent</option>
          </select>
        </label>

        <label>
          Subject
          <input value={subject} onChange={(e) => setSubject(e.target.value)} minLength={3} maxLength={160} required />
        </label>

        <label>
          Details
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={5}
            minLength={10}
            maxLength={4000}
            required
          />
        </label>

        <button type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit support ticket"}
        </button>
      </form>

      <section className="panel">
        <h3>Recent tickets</h3>
        {loading ? (
          <p>Loading tickets...</p>
        ) : tickets.length === 0 ? (
          <p>No tickets submitted yet.</p>
        ) : (
          <ul>
            {tickets.map((ticket) => (
              <li key={ticket.id}>
                <strong>{CATEGORY_LABELS[ticket.category]}</strong> · {ticket.priority} · {ticket.triageStatus} · SLA{" "}
                {ticket.slaTargetHours}h
                <br />
                {ticket.subject}
              </li>
            ))}
          </ul>
        )}
      </section>

      {status && <p className="success status-message" role="status">{status}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      <nav className="link-row" aria-label="Page links">
        <Link to="/today">Back to today</Link>
        <Link to="/settings">Settings</Link>
      </nav>
    </main>
  );
}
