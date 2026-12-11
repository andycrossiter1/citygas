import fs from 'fs';
import path from 'path';
import { MIGRATIONS_DIR, type QueryableClient } from './migrate';

export interface PgConstraintError extends Error {
  code: string;
  constraint?: string;
}

export function createPgError(code: string, message: string, constraint?: string): PgConstraintError {
  const err = new Error(message) as PgConstraintError;
  err.code = code;
  err.constraint = constraint;
  return err;
}

export function readMigrationSql(filename: string): string {
  const fullPath = path.join(MIGRATIONS_DIR, filename);
  return fs.readFileSync(fullPath, 'utf8');
}

export function extractTableBlock(sql: string, fullTableName: string): string {
  const escaped = fullTableName.replace(/\./g, '\\.');
  const pattern = new RegExp(
    `CREATE\\s+TABLE\\s+IF\\s+NOT\\s+EXISTS\\s+${escaped}\\s*\\(([\\s\\S]*?)\\);`,
    'i',
  );
  const match = sql.match(pattern);
  if (!match) {
    throw new Error(`Table DDL not found for ${fullTableName}`);
  }
  return match[1];
}

export function getColumnDefLine(tableBlock: string, columnName: string): string {
  const lines = tableBlock.split('\n').map((line) => line.trim());
  const match = lines.find((line) =>
    line.toLowerCase().startsWith(`${columnName.toLowerCase()} `),
  );
  if (!match) {
    throw new Error(`Column ${columnName} not found in table block`);
  }
  return match;
}

export function assertNotNullColumn(
  sql: string,
  fullTableName: string,
  columnName: string,
  row: Record<string, unknown>,
): void {
  const block = extractTableBlock(sql, fullTableName);
  const line = getColumnDefLine(block, columnName);
  if (!/\bNOT\s+NULL\b/i.test(line)) {
    throw new Error(`Column ${fullTableName}.${columnName} is missing NOT NULL constraint`);
  }
  if (row[columnName] === null || row[columnName] === undefined) {
    throw createPgError(
      '23502',
      `null value in column "${columnName}" of relation "${fullTableName}" violates not-null constraint`,
      columnName,
    );
  }
}

export function assertForeignKeyConstraint(
  sql: string,
  fullTableName: string,
  columnName: string,
  targetRef: string,
  onDeleteAction: 'CASCADE' | 'RESTRICT' | 'SET NULL',
  existingParentIds: Set<string>,
  parentIdValue: string,
): void {
  const block = extractTableBlock(sql, fullTableName);
  const line = getColumnDefLine(block, columnName);
  const refSnippet = `REFERENCES ${targetRef}`;
  const deleteSnippet = `ON DELETE ${onDeleteAction}`;
  if (!line.toUpperCase().includes(refSnippet.toUpperCase())) {
    throw new Error(`Missing FK ${refSnippet} on ${fullTableName}.${columnName}`);
  }
  if (!line.toUpperCase().includes(deleteSnippet.toUpperCase())) {
    throw new Error(`Missing ${deleteSnippet} on ${fullTableName}.${columnName}`);
  }
  if (!existingParentIds.has(parentIdValue)) {
    throw createPgError(
      '23503',
      `insert or update on table "${fullTableName}" violates foreign key constraint on "${columnName}"`,
      `${fullTableName}_${columnName}_fkey`,
    );
  }
}

export function createMockMigrationClient(): {
  client: QueryableClient;
  executedSql: string[];
} {
  const applied = new Set<string>();
  const executedSql: string[] = [];

  const client: QueryableClient = {
    query: jest.fn(async (sql: string, params?: unknown[]) => {
      executedSql.push(sql);
      const upper = sql.trim().toUpperCase();
      if (upper.startsWith('SELECT FILENAME FROM SCHEMA_MIGRATIONS')) {
        return { rows: Array.from(applied).map((filename) => ({ filename })), rowCount: applied.size };
      }
      if (upper.startsWith('INSERT INTO SCHEMA_MIGRATIONS')) {
        applied.add(String(params?.[0] ?? ''));
        return { rows: [], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    }),
  };

  return { client, executedSql };
}
