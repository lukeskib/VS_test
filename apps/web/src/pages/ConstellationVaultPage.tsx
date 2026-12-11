import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { getUserId } from "../lib/session";

type ActiveCohort = {
  activeCohort: {
    cohortId: string;
    name: string;
    chamberNumber: number;
    thresholdGoal: string;
    starBalance: number;
    startDate: string;
    endDate: string;
  } | null;
};

type VaultCard = {
  id: string;
  active_node: number;
  active_tormentor: number | null;
  unlock_count: number;
  is_unlocked: boolean;
  anonymized_fear: string | null;
  reframe_statement: string | null;
  action_taken: string | null;
};

export function ConstellationVaultPage() {
  const userId = getUserId();
  const [activeNode, setActiveNode] = useState(1);
  const [cohort, setCohort] = useState<ActiveCohort["activeCohort"]>(null);
  const [cards, setCards] = useState<VaultCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function loadCards(node = activeNode) {
    setError("");
    const result = (await api.browseVaultCards(node)) as { cards?: VaultCard[] };
    setCards(result.cards ?? []);
  }

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    Promise.all([api.getActiveCohort(), api.browseVaultCards(activeNode)])
      .then(([cohortData, cardsData]) => {
        setCohort((cohortData as ActiveCohort).activeCohort);
        setCards(((cardsData as { cards?: VaultCard[] }).cards ?? []));
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) {
          setError("V1.1 vault features are currently disabled.");
          return;
        }
        setError(err instanceof Error ? err.message : "Failed to load vault");
      })
      .finally(() => setLoading(false));
  }, [userId]);

  if (!userId) return <Navigate to="/onboarding" replace />;

  async function unlock(cardId: string) {
    setStatus("");
    setError("");
    try {
      await api.unlockVaultCard(cardId);
      setStatus("Transmission unlocked.");
      await loadCards();
      const active = (await api.getActiveCohort()) as ActiveCohort;
      setCohort(active.activeCohort);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to unlock transmission");
    }
  }

  return (
    <main>
      <h2>Constellation Vault</h2>
      {loading && <p>Loading vault...</p>}
      {cohort && (
        <section className="panel">
          <h3>Active cohort</h3>
          <p>{cohort.name} · Chamber {cohort.chamberNumber}</p>
          <p>Threshold goal: {cohort.thresholdGoal}</p>
          <p>Star balance: {cohort.starBalance}</p>
        </section>
      )}

      <section className="panel">
        <h3>Browse by active node</h3>
        <label>
          Active node
          <input
            type="number"
            min={1}
            max={9}
            value={activeNode}
            onChange={(event) => setActiveNode(Number(event.target.value) || 1)}
          />
        </label>
        <button type="button" onClick={() => void loadCards(activeNode)}>Refresh cards</button>
      </section>

      <section className="panel">
        <h3>Transmission cards</h3>
        {cards.length === 0 && <p>No approved cards for this node yet.</p>}
        <ul className="action-list">
          {cards.map((card) => (
            <li key={card.id}>
              <span>
                Node {card.active_node}
                {card.active_tormentor ? ` · Tormentor ${card.active_tormentor}` : ""}
              </span>
              {card.is_unlocked ? (
                <div>
                  <p><strong>Fear:</strong> {card.anonymized_fear}</p>
                  <p><strong>Reframe:</strong> {card.reframe_statement}</p>
                  <p><strong>Action:</strong> {card.action_taken}</p>
                </div>
              ) : (
                <button type="button" onClick={() => void unlock(card.id)}>Unlock for 1 Star</button>
              )}
            </li>
          ))}
        </ul>
      </section>

      {status && <p className="success" role="status">{status}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <nav className="link-row" aria-label="Page links">
        <Link to="/today">Back to today</Link>
        <Link to="/settings">Settings</Link>
      </nav>
    </main>
  );
}
