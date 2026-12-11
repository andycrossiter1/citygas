import request from 'supertest';
import type { OperationalReport } from '@second-portal-stage-1/common';

const mockQuery = jest.fn();
jest.mock('../../db/pool', () => ({
  isDbConfigured: () => true,
  dbPool: { query: (...args: unknown[]) => mockQuery(...args) },
}));

import { createApp } from '../../app';
import { signSessionToken } from '../../middleware/auth';
import {
  assertAllowedBackOfficeChannel,
  isManualFallbackChannel,
} from '../operational-reports.service';

const SAMPLE_REPORT: OperationalReport = {
  id: '018f3a2b-7c10-4e3a-9c71-2b83a9101111',
  created_at: '2024-01-16T02:00:00Z',
  executed_at: '2024-01-16T02:05:32Z',
  export_type: 'CUSTOMER_REGISTRATION',
  artifact_url: 'https://blob.adnocdistribution.ae/reports/2024/01/cust_reg_20240115.xlsx',
  export_format: 'EXCEL',
  export_status: 'COMPLETED',
  filter_end_at: '2024-01-15T23:59:59Z',
  filter_start_at: '2024-01-01T00:00:00Z',
  requested_by_actor_id: '77a8e521-419b-4328-86d1-41e976da89b1',
};

function makeAuthHeader(role: string, scopeId = SAMPLE_REPORT.requested_by_actor_id): string {
  return `Bearer ${signSessionToken({ userId: `user-${role}`, role, scopeId })}`;
}

describe('SECP-16 BackOfficeOperationalReport Service & Routes', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  it('[SCN_API_CRUD_HAPPY] CRUD /api/operational-reports returns 201, 200, and 204', async () => {
    const app = createApp();
    const auth = makeAuthHeader('internal_operations');
    const { id: _ignored, ...createBody } = SAMPLE_REPORT;
    void _ignored;

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_REPORT], rowCount: 1 });
    const created = await request(app)
      .post('/api/operational-reports')
      .set('Authorization', auth)
      .send(createBody);
    expect(created.status).toBe(201);
    expect(created.body.id).toBe(SAMPLE_REPORT.id);

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_REPORT], rowCount: 1 });
    const listed = await request(app).get('/api/operational-reports').set('Authorization', auth);
    expect(listed.status).toBe(200);
    expect(listed.body.items).toHaveLength(1);

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_REPORT], rowCount: 1 });
    const fetched = await request(app)
      .get(`/api/operational-reports/${SAMPLE_REPORT.id}`)
      .set('Authorization', auth);
    expect(fetched.status).toBe(200);
    expect(fetched.body.export_format).toBe('EXCEL');

    const updatedRow = { ...SAMPLE_REPORT, export_status: 'FAILED' };
    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_REPORT], rowCount: 1 });
    mockQuery.mockResolvedValueOnce({ rows: [updatedRow], rowCount: 1 });
    const updated = await request(app)
      .put(`/api/operational-reports/${SAMPLE_REPORT.id}`)
      .set('Authorization', auth)
      .send({ ...createBody, export_status: 'FAILED' });
    expect(updated.status).toBe(200);
    expect(updated.body.export_status).toBe('FAILED');

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_REPORT], rowCount: 1 });
    mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 1 });
    const deleted = await request(app)
      .delete(`/api/operational-reports/${SAMPLE_REPORT.id}`)
      .set('Authorization', auth);
    expect(deleted.status).toBe(204);
  });

  it('[SCN_API_VALIDATION_422] Invalid payload returns 422 VALIDATION_ERROR', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/operational-reports')
      .set('Authorization', makeAuthHeader('internal_operations'))
      .send({ export_format: 'WORD', export_type: 'INVALID' });

    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('[SCN_API_UNAUTH_401] Unauthenticated request returns 401', async () => {
    const app = createApp();
    const res = await request(app).get('/api/operational-reports');
    expect(res.status).toBe(401);
  });

  it('[SCN_API_FORBIDDEN_403] Disallowed non-admin role returns 403', async () => {
    const app = createApp();
    const res = await request(app)
      .get('/api/operational-reports')
      .set('Authorization', makeAuthHeader('customer'));
    expect(res.status).toBe(403);
  });

  it('[SCN_API_NOT_FOUND_404] Missing operational report returns 404', async () => {
    const app = createApp();
    mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 });
    const res = await request(app)
      .get('/api/operational-reports/11111111-1111-4111-8111-111111111111')
      .set('Authorization', makeAuthHeader('internal_operations'));

    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });

  it('[SCN_API_RULE_1] REQ-01-01.13 Denies mobile client channel requests to admin endpoints with 403', async () => {
    const app = createApp();
    const res = await request(app)
      .get('/api/operational-reports')
      .set('Authorization', makeAuthHeader('internal_operations'))
      .set('x-client-channel', 'mobile');

    expect(res.status).toBe(403);
    expect(res.body.code).toBe('FORBIDDEN_CHANNEL');
  });

  it('[SCN_API_RULE_2] REQ-01-01.13 Isolates Tamm manual fallback channel with zero API integration', () => {
    expect(isManualFallbackChannel('tamm')).toBe(true);
    expect(isManualFallbackChannel('TAMM_PORTAL')).toBe(true);
    expect(isManualFallbackChannel('back_office_web')).toBe(false);
    expect(() => assertAllowedBackOfficeChannel('tamm')).toThrow();
    expect(() => assertAllowedBackOfficeChannel('mobile')).toThrow();
    expect(() => assertAllowedBackOfficeChannel('back_office_web')).not.toThrow();
  });
});
