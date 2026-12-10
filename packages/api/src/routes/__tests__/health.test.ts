import request from 'supertest';
jest.mock('../../db/pool', () => ({ isDbConfigured: () => true, dbPool: { query: jest.fn(async () => ({ rows: [{ ok: 1 }] })) } }));
import { createApp } from '../../app';
describe('GET /api/health', () => {
  it('returns 200 ok', async () => {
    const res = await request(createApp()).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, status: 'ok', db: 'connected' });
  });
});
