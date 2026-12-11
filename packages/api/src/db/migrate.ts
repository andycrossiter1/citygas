import fs from 'fs';
import path from 'path';
import type { Pool, PoolClient, QueryResult } from 'pg';

export interface QueryableClient {
  query(sql: string, params?: unknown[]): Promise<Pick<QueryResult, 'rows' | 'rowCount'>>;
}

export interface MigrationRunResult {
  applied: string[];
  skipped: string[];
  errors: number;
}

export const MIGRATIONS_DIR = path.resolve(__dirname, 'migrations');

const ENSURE_TRACKING_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS schema_migrations (
  filename TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

const PRIORITY_MIGRATIONS: Record<string, number> = {
  '0000_schema_migrations.sql': 0,
  'customer-profiles.sql': 1,
  'disconnection-requests.sql': 2,
  'meter-readings.sql': 3,
  'statements-of-account.sql': 4,
};

export function listMigrationFiles(migrationsDir: string = MIGRATIONS_DIR): string[] {
  if (!fs.existsSync(migrationsDir)) return [];
  return fs
    .readdirSync(migrationsDir)
    .filter((entry) => entry.endsWith('.sql'))
    .sort((a, b) => {
      const rankA = PRIORITY_MIGRATIONS[a] ?? 10;
      const rankB = PRIORITY_MIGRATIONS[b] ?? 10;
      return rankA !== rankB ? rankA - rankB : a.localeCompare(b);
    });
}

async function getAppliedMigrations(client: QueryableClient): Promise<Set<string>> {
  await client.query(ENSURE_TRACKING_TABLE_SQL);
  const res = await client.query('SELECT filename FROM schema_migrations ORDER BY filename ASC');
  return new Set(res.rows.map((row) => String((row as { filename?: unknown }).filename ?? '')));
}

export async function runMigrations(
  client: QueryableClient,
  migrationsDir: string = MIGRATIONS_DIR,
): Promise<MigrationRunResult> {
  const files = listMigrationFiles(migrationsDir);
  const alreadyApplied = await getAppliedMigrations(client);
  const applied: string[] = [];
  const skipped: string[] = [];

  for (const filename of files) {
    if (alreadyApplied.has(filename)) {
      skipped.push(filename);
      continue;
    }
    const sql = fs.readFileSync(path.join(migrationsDir, filename), 'utf8').trim();
    if (sql.length > 0) {
      await client.query(sql);
    }
    await client.query(
      'INSERT INTO schema_migrations (filename) VALUES ($1) ON CONFLICT (filename) DO NOTHING',
      [filename],
    );
    applied.push(filename);
  }

  return { applied, skipped, errors: 0 };
}

export async function runMigrationsInTransaction(
  pool: Pick<Pool, 'connect'>,
  migrationsDir: string = MIGRATIONS_DIR,
): Promise<MigrationRunResult> {
  const client: PoolClient = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await runMigrations(client, migrationsDir);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
