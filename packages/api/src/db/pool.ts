import { Pool, type PoolConfig } from 'pg';

export function isDbConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.DATABASE_URL?.trim()) return true;
  const hasSocket = Boolean(env.INSTANCE_CONNECTION_NAME?.trim());
  const hasCreds = Boolean(env.DB_USER?.trim() && env.DB_PASSWORD?.trim());
  return hasSocket && hasCreds;
}

export function resolvePoolConfig(env: NodeJS.ProcessEnv = process.env): PoolConfig {
  const connectionString = env.DATABASE_URL?.trim();
  if (connectionString) {
    return { connectionString };
  }
  const instance = env.INSTANCE_CONNECTION_NAME?.trim();
  if (instance) {
    return {
      host: `/cloudsql/${instance}`,
      database: env.DB_NAME,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
    };
  }
  return {};
}

export function createDbPool(env: NodeJS.ProcessEnv = process.env): Pool {
  return new Pool(resolvePoolConfig(env));
}

export const dbPool = createDbPool();
