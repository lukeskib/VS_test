import type { Pool, PoolClient, QueryResult } from "pg";

type SpendStarResult =
  | { status: "unlocked"; vault_card_id: string; star_balance: number }
  | { status: "already_unlocked"; vault_card_id: string; star_balance: number }
  | { status: "insufficient_stars"; vault_card_id: string; star_balance: number };

type Queryable = Pool | PoolClient;

async function queryBalance(db: Queryable, userId: string): Promise<QueryResult<{ balance: string }>> {
  return db.query<{ balance: string }>(
    `SELECT COALESCE(SUM(delta), 0)::text AS balance
     FROM star_ledger
     WHERE user_id = $1`,
    [userId]
  );
}

export async function getStarBalance(db: Queryable, userId: string): Promise<number> {
  const res = await queryBalance(db, userId);
  return Number(res.rows[0]?.balance ?? "0");
}

export async function spendStarForUnlock(
  db: Pool,
  userId: string,
  vaultCardId: string
): Promise<SpendStarResult> {
  const alreadyUnlocked = await db.query<{ id: string }>(
    `SELECT id FROM vault_unlocks WHERE user_id = $1 AND vault_card_id = $2 LIMIT 1`,
    [userId, vaultCardId]
  );
  if (alreadyUnlocked.rows[0]) {
    return {
      status: "already_unlocked",
      vault_card_id: vaultCardId,
      star_balance: await getStarBalance(db, userId),
    };
  }

  const balance = await getStarBalance(db, userId);
  if (balance < 1) {
    return { status: "insufficient_stars", vault_card_id: vaultCardId, star_balance: balance };
  }

  const card = await db.query<{ id: string }>(
    `SELECT id FROM constellation_vault WHERE id = $1 AND is_approved = TRUE LIMIT 1`,
    [vaultCardId]
  );
  if (!card.rows[0]) {
    throw new Error("Vault transmission not found or not approved");
  }

  const txn = await db.connect();
  try {
    await txn.query("BEGIN");
    const balanceInTxn = await getStarBalance(txn, userId);
    if (balanceInTxn < 1) {
      await txn.query("ROLLBACK");
      return {
        status: "insufficient_stars",
        vault_card_id: vaultCardId,
        star_balance: balanceInTxn,
      };
    }

    await txn.query(
      `INSERT INTO star_ledger (user_id, delta, reason, reference_id)
       VALUES ($1, -1, 'vault_unlock', $2)`,
      [userId, vaultCardId]
    );
    await txn.query(
      `INSERT INTO vault_unlocks (user_id, vault_card_id) VALUES ($1, $2)
       ON CONFLICT (user_id, vault_card_id) DO NOTHING`,
      [userId, vaultCardId]
    );
    await txn.query(
      `UPDATE constellation_vault
       SET unlock_count = unlock_count + 1
       WHERE id = $1`,
      [vaultCardId]
    );
    await txn.query("COMMIT");
  } catch (error) {
    await txn.query("ROLLBACK");
    throw error;
  } finally {
    txn.release();
  }

  return {
    status: "unlocked",
    vault_card_id: vaultCardId,
    star_balance: await getStarBalance(db, userId),
  };
}
