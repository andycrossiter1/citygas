import type { Pool } from 'pg';
import type { QueryableClient } from './migrate';
import { withRollbackTx } from './testHarness';

export interface SeedStatement {
  name: string;
  sql: string;
  params?: unknown[];
}

export interface SeedRunResult {
  executed: string[];
}

export interface SeedRollbackResult extends SeedRunResult {
  rolledBack: boolean;
}

export const DEFAULT_SEEDS: SeedStatement[] = [];

export async function runSeeds(
  client: QueryableClient,
  seeds: SeedStatement[] = DEFAULT_SEEDS,
): Promise<SeedRunResult> {
  const executed: string[] = [];
  for (const seed of seeds) {
    await client.query(seed.sql, seed.params ?? []);
    executed.push(seed.name);
  }
  return { executed };
}

export async function runSeedWithRollback(
  pool: Pool,
  seeds: SeedStatement[] = DEFAULT_SEEDS,
): Promise<SeedRollbackResult> {
  const result = await withRollbackTx(pool, async (client) => runSeeds(client, seeds));
  return { executed: result.executed, rolledBack: true };
}
