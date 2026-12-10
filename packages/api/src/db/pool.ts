import { Pool, type PoolConfig } from 'pg';

export function isDbConfigured(): boolean {
  if (process.env.DATABASE_URL?.trim()) return true;
  const hasSocket = Boolean(process.env.INSTANCE_CONNECTION_NAME?.trim());
  const hasCreds = Boolean(process.env.DB_USER?.trim() && process.env.DB_PASSWORD?.trim());
  return hasSocket && hasCreds;
}

function resolvePoolConfig(): PoolConfig {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (connectionString) return { connectionString };
  const instance = process.env.INSTANCE_CONNECTION_NAME?.trim();
  if (instance) {
    return { host: '/cloudsql/' + instance, database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD };
  }
  return {};
}

export const dbPool = new Pool(resolvePoolConfig());
