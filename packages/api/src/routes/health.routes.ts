import { Router } from 'express';
import { dbPool, isDbConfigured } from '../db/pool';
export const healthRouter = Router();
healthRouter.get('/health', async (_req, res) => {
  if (!isDbConfigured()) { res.status(200).json({ ok: true, status: 'ok', db: 'not_configured' }); return; }
  try { await dbPool.query('SELECT 1'); res.status(200).json({ ok: true, status: 'ok', db: 'connected' }); }
  catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    process.stderr.write(`health check db error: ${msg}\n`);
    res.status(503).json({ ok: false, status: 'degraded', db: 'error' });
  }
});
