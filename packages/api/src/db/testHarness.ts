import type { Pool, PoolClient } from 'pg';
export async function withRollbackTx<T>(pool: Pool, fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try { await client.query('BEGIN'); return await fn(client); }
  finally { await client.query('ROLLBACK'); client.release(); }
}
