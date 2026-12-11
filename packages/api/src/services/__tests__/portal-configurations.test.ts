import request from 'supertest';
import type { PortalConfiguration } from '@second-portal-stage-1/common';

const mockQuery = jest.fn();
jest.mock('../../db/pool', () => ({
  isDbConfigured: () => true,
  dbPool: { query: (...args: unknown[]) => mockQuery(...args) },
}));

import { createApp } from '../../app';
import { signSessionToken } from '../../middleware/auth';
import { listPortalConfigurations } from '../portal-configurations.service';

const SAMPLE_CONFIG: PortalConfiguration = {
  id: '11111111-2222-3333-4444-555555555551',
};

function makeAuthHeader(role: string): string {
  return `Bearer ${signSessionToken({ userId: `user-${role}`, role, scopeId: 'org-adnoc' })}`;
}

describe('SECP-20 PortalConfiguration Service & Routes', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  it('[SCN_API_CRUD_HAPPY] CRUD /api/portal-configurations returns 201, 200, and 204', async () => {
    const app = createApp();
    const auth = makeAuthHeader('internal_operations');

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_CONFIG], rowCount: 1 });
    const created = await request(app)
      .post('/api/portal-configurations')
      .set('Authorization', auth)
      .send({ id: SAMPLE_CONFIG.id });
    expect(created.status).toBe(201);
    expect(created.body.id).toBe(SAMPLE_CONFIG.id);

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_CONFIG], rowCount: 1 });
    const listed = await request(app).get('/api/portal-configurations').set('Authorization', auth);
    expect(listed.status).toBe(200);
    expect(listed.body.items).toHaveLength(1);

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_CONFIG], rowCount: 1 });
    const directList = await listPortalConfigurations();
    expect(directList).toEqual([SAMPLE_CONFIG]);

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_CONFIG], rowCount: 1 });
    const fetched = await request(app)
      .get(`/api/portal-configurations/${SAMPLE_CONFIG.id}`)
      .set('Authorization', auth);
    expect(fetched.status).toBe(200);
    expect(fetched.body.id).toBe(SAMPLE_CONFIG.id);

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_CONFIG], rowCount: 1 });
    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_CONFIG], rowCount: 1 });
    const updated = await request(app)
      .put(`/api/portal-configurations/${SAMPLE_CONFIG.id}`)
      .set('Authorization', auth)
      .send({ id: SAMPLE_CONFIG.id });
    expect(updated.status).toBe(200);
    expect(updated.body.id).toBe(SAMPLE_CONFIG.id);

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_CONFIG], rowCount: 1 });
    mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 1 });
    const deleted = await request(app)
      .delete(`/api/portal-configurations/${SAMPLE_CONFIG.id}`)
      .set('Authorization', auth);
    expect(deleted.status).toBe(204);
  });

  it('[SCN_API_VALIDATION_422] Invalid payload returns 422 VALIDATION_ERROR', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/portal-configurations')
      .set('Authorization', makeAuthHeader('internal_operations'))
      .send({ id: 'not-a-valid-uuid' });

    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('[SCN_API_UNAUTH_401] Unauthenticated request returns 401', async () => {
    const app = createApp();
    const res = await request(app).get('/api/portal-configurations');
    expect(res.status).toBe(401);
  });

  it('[SCN_API_FORBIDDEN_403] Disallowed actor role returns 403', async () => {
    const app = createApp();
    const res = await request(app)
      .get('/api/portal-configurations')
      .set('Authorization', makeAuthHeader('customer'));
    expect(res.status).toBe(403);
  });

  it('[SCN_API_NOT_FOUND_404] Missing portal configuration returns 404', async () => {
    const app = createApp();
    mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 });
    const res = await request(app)
      .get('/api/portal-configurations/11111111-1111-4111-8111-111111111111')
      .set('Authorization', makeAuthHeader('internal_operations'));

    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });
});
