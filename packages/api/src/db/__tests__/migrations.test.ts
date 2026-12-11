import type { Pool, PoolClient } from 'pg';
import { resolvePoolConfig, isDbConfigured } from '../pool';
import { listMigrationFiles, runMigrations, runMigrationsInTransaction } from '../migrate';
import { runSeedWithRollback } from '../seed';

interface InMemoryTxState {
  committedMigrations: Set<string>;
  pendingMigrations: Set<string>;
  committedRows: Array<{ table: string; id: string }>;
  pendingRows: Array<{ table: string; id: string }>;
  inTx: boolean;
  released: boolean;
}

function handleTxControl(state: InMemoryTxState, trimmed: string): boolean {
  if (trimmed === 'BEGIN') {
    state.inTx = true;
    state.pendingMigrations = new Set(state.committedMigrations);
    state.pendingRows = [...state.committedRows];
    return true;
  }
  if (trimmed === 'COMMIT') {
    state.inTx = false;
    state.committedMigrations = new Set(state.pendingMigrations);
    state.committedRows = [...state.pendingRows];
    return true;
  }
  if (trimmed === 'ROLLBACK') {
    state.inTx = false;
    state.pendingMigrations = new Set(state.committedMigrations);
    state.pendingRows = [...state.committedRows];
    return true;
  }
  return false;
}

function executeMockQuery(state: InMemoryTxState, sql: string, params?: unknown[]) {
  const trimmed = sql.trim().toUpperCase();
  if (handleTxControl(state, trimmed)) {
    return { rows: [], rowCount: 0 };
  }
  if (trimmed.startsWith('SELECT FILENAME FROM SCHEMA_MIGRATIONS')) {
    const source = state.inTx ? state.pendingMigrations : state.committedMigrations;
    return { rows: Array.from(source).map((filename) => ({ filename })), rowCount: source.size };
  }
  if (trimmed.startsWith('INSERT INTO SCHEMA_MIGRATIONS')) {
    const target = state.inTx ? state.pendingMigrations : state.committedMigrations;
    target.add(String(params?.[0] ?? ''));
    return { rows: [], rowCount: 1 };
  }
  if (trimmed.startsWith('INSERT INTO SEED_AUDIT')) {
    const target = state.inTx ? state.pendingRows : state.committedRows;
    target.push({ table: 'seed_audit', id: String(params?.[0] ?? 'seed-1') });
    return { rows: [], rowCount: 1 };
  }
  return { rows: [], rowCount: 0 };
}

function createMockDb(): { pool: Pool; state: InMemoryTxState } {
  const state: InMemoryTxState = {
    committedMigrations: new Set<string>(),
    pendingMigrations: new Set<string>(),
    committedRows: [],
    pendingRows: [],
    inTx: false,
    released: false,
  };
  const query = jest.fn(async (sql: string, params?: unknown[]) =>
    executeMockQuery(state, sql, params),
  );
  const client = {
    query,
    release: jest.fn(() => {
      state.released = true;
    }),
  } as unknown as PoolClient;
  const pool = { connect: jest.fn(async () => client), query } as unknown as Pool;
  return { pool, state };
}

describe('SECP-1 Foundation Database Migrations, Seed Runner & Pool Config', () => {
  it('[FND-DB-IDEM] Migrations are idempotent when run twice in transaction with 0 errors', async () => {
    const { pool, state } = createMockDb();
    const files = listMigrationFiles();
    expect(files.length).toBeGreaterThanOrEqual(1);
    expect(files[0]).toBe('0000_schema_migrations.sql');

    const firstRun = await runMigrationsInTransaction(pool);
    const secondRun = await runMigrationsInTransaction(pool);

    expect(firstRun.errors).toBe(0);
    expect(firstRun.applied).toEqual(files);
    expect(secondRun.errors).toBe(0);
    expect(secondRun.applied).toEqual([]);
    expect(secondRun.skipped).toEqual(files);
    expect(state.committedMigrations.size).toBe(files.length);

    const client = await pool.connect();
    const directRun = await runMigrations(client);
    expect(directRun.errors).toBe(0);
    expect(directRun.applied).toEqual([]);
  });

  it('[FND-DB-ROLLBACK] Seed runner rolls back cleanly with 0 residual rows', async () => {
    const { pool, state } = createMockDb();
    const result = await runSeedWithRollback(pool, [
      { name: 'seed-smoke-row', sql: 'INSERT INTO seed_audit (id) VALUES ($1)', params: ['row-1'] },
    ]);

    expect(result.executed).toEqual(['seed-smoke-row']);
    expect(result.rolledBack).toBe(true);
    expect(state.committedRows).toHaveLength(0);
    expect(state.pendingRows).toHaveLength(0);
    expect(state.inTx).toBe(false);
    expect(state.released).toBe(true);
  });

  it('resolves DATABASE_URL and Cloud SQL Unix socket with zero localhost fallback', () => {
    const fromUrl = resolvePoolConfig({
      DATABASE_URL: 'postgresql://user:pass@10.0.0.5:5432/second_portal',
    });
    expect(fromUrl.connectionString).toBe('postgresql://user:pass@10.0.0.5:5432/second_portal');
    expect(isDbConfigured({ DATABASE_URL: 'postgresql://user:pass@10.0.0.5:5432/db' })).toBe(true);

    const fromSocket = resolvePoolConfig({
      INSTANCE_CONNECTION_NAME: 'adnoc-517105:us-central1:second-portal-stage-1-db',
      DB_NAME: 'second-portal-stage-1',
      DB_USER: 'app_user',
      DB_PASSWORD: 'secret',
    });
    expect(fromSocket.host).toBe('/cloudsql/adnoc-517105:us-central1:second-portal-stage-1-db');
    expect(fromSocket.database).toBe('second-portal-stage-1');

    const unconfigured = resolvePoolConfig({});
    expect(unconfigured).toEqual({});
    expect(JSON.stringify(unconfigured)).not.toContain('localhost');
    expect(isDbConfigured({})).toBe(false);
  });
});
