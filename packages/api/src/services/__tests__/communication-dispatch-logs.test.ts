import request from 'supertest';
import { ClefTelemetryEventSchema, type CommunicationDispatchLog } from '@second-portal-stage-1/common';

const mockQuery = jest.fn();
jest.mock('../../db/pool', () => ({
  isDbConfigured: () => true,
  dbPool: { query: (...args: unknown[]) => mockQuery(...args) },
}));

import { createApp } from '../../app';
import { signSessionToken } from '../../middleware/auth';
import {
  buildClefTelemetryPayload,
  containsSensitiveSecret,
} from '../communication-dispatch-logs.service';

const SAMPLE_LOG: CommunicationDispatchLog = {
  id: 'a1100001-0001-4000-8000-000000000001',
  channel: 'SMS',
  trace_id: '00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01',
  created_at: '2024-01-15T08:30:05Z',
  dispatched_at: '2024-01-15T08:30:07Z',
  error_message: 'Delivery gateway timeout retry succeeded',
  correlation_id: 'CORR-OTP-20240115-001',
  dispatch_status: 'DELIVERED',
  customer_profile_id: 'a4d3f521-4f93-4702-86ec-35071f008801',
  external_reference_id: 'ETISALAT-SMS-9918231',
  recipient_destination: '+97150****567',
};

function makeAuthHeader(role: string, scopeId = SAMPLE_LOG.customer_profile_id ?? 'default'): string {
  const token = signSessionToken({ userId: `user-${role}`, role, scopeId });
  return `Bearer ${token}`;
}

describe('SECP-8 CommunicationDispatchLog Service & Routes', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  it('[SCN_API_CRUD_HAPPY] CRUD /api/communication-dispatch-logs returns 201, 200, and 204', async () => {
    const app = createApp();
    const auth = makeAuthHeader('internal_operations', 'ops-scope');
    const { id: _ignored, ...createBody } = SAMPLE_LOG;
    void _ignored;

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_LOG], rowCount: 1 });
    const created = await request(app)
      .post('/api/communication-dispatch-logs')
      .set('Authorization', auth)
      .send(createBody);
    expect(created.status).toBe(201);
    expect(created.body.id).toBe(SAMPLE_LOG.id);

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_LOG], rowCount: 1 });
    const listed = await request(app)
      .get('/api/communication-dispatch-logs')
      .set('Authorization', auth);
    expect(listed.status).toBe(200);
    expect(listed.body.items).toHaveLength(1);

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_LOG], rowCount: 1 });
    const fetched = await request(app)
      .get(`/api/communication-dispatch-logs/${SAMPLE_LOG.id}`)
      .set('Authorization', auth);
    expect(fetched.status).toBe(200);
    expect(fetched.body.channel).toBe('SMS');

    const updatedRow = { ...SAMPLE_LOG, dispatch_status: 'FAILED' };
    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_LOG], rowCount: 1 });
    mockQuery.mockResolvedValueOnce({ rows: [updatedRow], rowCount: 1 });
    const updated = await request(app)
      .put(`/api/communication-dispatch-logs/${SAMPLE_LOG.id}`)
      .set('Authorization', auth)
      .send({ ...createBody, dispatch_status: 'FAILED' });
    expect(updated.status).toBe(200);
    expect(updated.body.dispatch_status).toBe('FAILED');

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_LOG], rowCount: 1 });
    mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 1 });
    const deleted = await request(app)
      .delete(`/api/communication-dispatch-logs/${SAMPLE_LOG.id}`)
      .set('Authorization', auth);
    expect(deleted.status).toBe(204);
  });

  it('[SCN_API_VALIDATION_422] Invalid payload returns 422 VALIDATION_ERROR', async () => {
    const app = createApp();
    const auth = makeAuthHeader('internal_operations');

    const res = await request(app)
      .post('/api/communication-dispatch-logs')
      .set('Authorization', auth)
      .send({ channel: 'PIGEON', dispatch_status: 'INVALID' });

    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('[SCN_API_UNAUTH_401] Unauthenticated request returns 401', async () => {
    const app = createApp();
    const res = await request(app).get('/api/communication-dispatch-logs');
    expect(res.status).toBe(401);
  });

  it('[SCN_API_FORBIDDEN_403] Disallowed actor or cross-scope customer returns 403', async () => {
    const app = createApp();

    const disallowedRole = await request(app)
      .get('/api/communication-dispatch-logs')
      .set('Authorization', makeAuthHeader('external_vendor'));
    expect(disallowedRole.status).toBe(403);

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_LOG], rowCount: 1 });
    const wrongCustomer = await request(app)
      .get(`/api/communication-dispatch-logs/${SAMPLE_LOG.id}`)
      .set('Authorization', makeAuthHeader('customer', '00000000-0000-4000-8000-000000000099'));
    expect(wrongCustomer.status).toBe(403);
  });

  it('[SCN_API_NOT_FOUND_404] Missing communication dispatch log returns 404', async () => {
    const app = createApp();
    mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 });

    const res = await request(app)
      .get('/api/communication-dispatch-logs/11111111-1111-4111-8111-111111111111')
      .set('Authorization', makeAuthHeader('internal_operations'));
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });

  it('[SCN_API_RULE_1] REQ-01-02.13 CLEF payload conforms to schema and blocks PAN/OTP leakage', () => {
    const clef = buildClefTelemetryPayload(SAMPLE_LOG);
    expect(ClefTelemetryEventSchema.parse(clef)).toBeTruthy();
    expect(clef['@t']).toBe(SAMPLE_LOG.created_at);
    expect(clef['@mt']).toContain('SMS');
    expect(containsSensitiveSecret('OTP: 482910 sent')).toBe(true);
    expect(containsSensitiveSecret('Card 4532015112830366 failed')).toBe(true);
    expect(containsSensitiveSecret(SAMPLE_LOG.error_message)).toBe(false);
  });

  it('[SCN_API_RULE_2] REQ-01-02.13 Every log event includes traceId, correlationId, timestamp, and serviceOrigin', () => {
    const clef = buildClefTelemetryPayload(SAMPLE_LOG, 'second-portal-stage-1-bff');
    expect(clef.traceId).toBe(SAMPLE_LOG.trace_id);
    expect(clef.correlationId).toBe(SAMPLE_LOG.correlation_id);
    expect(clef['@t']).toBe(SAMPLE_LOG.created_at);
    expect(clef.serviceOrigin).toBe('second-portal-stage-1-bff');
  });
});
