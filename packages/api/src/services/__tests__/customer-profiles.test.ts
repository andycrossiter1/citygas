import request from 'supertest';
import type { CustomerProfile } from '@second-portal-stage-1/common';

const mockQuery = jest.fn();
jest.mock('../../db/pool', () => ({
  isDbConfigured: () => true,
  dbPool: { query: (...args: unknown[]) => mockQuery(...args) },
}));

import { createApp } from '../../app';
import { signSessionToken } from '../../middleware/auth';
import {
  assertLinkedGasAccountAccess,
  resolveAuthFallback,
  resolveRoleClassification,
  validateCustomerUniqueness,
  validateDocumentReference,
  verifyOtpSubmission,
} from '../customer-profiles.rules';

const SAMPLE_PROFILE: CustomerProfile = {
  id: 'a4d3f521-4f93-4702-86ec-35071f008801',
  email: 'ahmed.almansoori@adnocdistribution.ae',
  username: 'ahmed_almansoori',
  full_name: 'Ahmed Sultan Al-Mansoori',
  created_at: '2024-01-01T00:00:00.000Z',
  updated_at: '2024-01-15T08:35:10Z',
  nationality: 'United Arab Emirates',
  locked_until: null,
  mobile_number: '+971501234567',
  password_hash: '$2b$12$e8Y6bFv6X.3E6yZkH8Iqfe4w5H1N9xZ/mSgYVz9JqG.kRlt2V0m5S',
  uae_pass_uuid: 'f81d4fae-7dec-11d0-a765-00a0c91e6bf6',
  account_status: 'live',
  create_password: 'Password#2024!A',
  is_otp_verified: true,
  landline_number: '+97126123456',
  is_terms_accepted: true,
  emirates_id_number: '784-1985-1234567-1',
  role_classification: 'owner',
  failed_login_attempts: 0,
  registration_password: 'Password#2024!A',
};

function makeAuth(role: string, scopeId = SAMPLE_PROFILE.id): string {
  return `Bearer ${signSessionToken({ userId: `user-${role}`, role, scopeId })}`;
}

describe('SECP-10 CustomerProfile Service & Routes', () => {
  beforeEach(() => mockQuery.mockReset());

  it('[SCN_API_CRUD_HAPPY] CRUD /api/customer-profiles returns 201, 200, and 204', async () => {
    const app = createApp();
    const auth = makeAuth('internal_operations');
    const { id: _i, created_at: _c, updated_at: _u, ...body } = SAMPLE_PROFILE;
    void _i; void _c; void _u;

    mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 });
    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_PROFILE], rowCount: 1 });
    const created = await request(app).post('/api/customer-profiles').set('Authorization', auth).send(body);
    expect(created.status).toBe(201);

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_PROFILE], rowCount: 1 });
    const listed = await request(app).get('/api/customer-profiles').set('Authorization', auth);
    expect(listed.status).toBe(200);
    expect(listed.body.items).toHaveLength(1);

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_PROFILE], rowCount: 1 });
    const fetched = await request(app).get(`/api/customer-profiles/${SAMPLE_PROFILE.id}`).set('Authorization', auth);
    expect(fetched.status).toBe(200);

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_PROFILE], rowCount: 1 });
    mockQuery.mockResolvedValueOnce({ rows: [{ ...SAMPLE_PROFILE, full_name: 'Updated Name' }], rowCount: 1 });
    const updated = await request(app).put(`/api/customer-profiles/${SAMPLE_PROFILE.id}`).set('Authorization', auth).send({ full_name: 'Updated Name' });
    expect(updated.status).toBe(200);
    expect(updated.body.full_name).toBe('Updated Name');

    mockQuery.mockResolvedValueOnce({ rows: [SAMPLE_PROFILE], rowCount: 1 });
    mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 1 });
    const deleted = await request(app).delete(`/api/customer-profiles/${SAMPLE_PROFILE.id}`).set('Authorization', auth);
    expect(deleted.status).toBe(204);
  });

  it('[SCN_API_VALIDATION_422] Invalid payload returns 422 VALIDATION_ERROR', async () => {
    const res = await request(createApp())
      .post('/api/customer-profiles')
      .set('Authorization', makeAuth('customer'))
      .send({ email: 'not-an-email', account_status: 'bad' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('[SCN_API_UNAUTH_401] Unauthenticated request returns 401', async () => {
    const res = await request(createApp()).get('/api/customer-profiles');
    expect(res.status).toBe(401);
  });

  it('[SCN_API_FORBIDDEN_403] Disallowed actor role returns 403', async () => {
    const res = await request(createApp())
      .get('/api/customer-profiles')
      .set('Authorization', makeAuth('external_auditor'));
    expect(res.status).toBe(403);
  });

  it('[SCN_API_NOT_FOUND_404] Missing customer profile returns 404', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 });
    const res = await request(createApp())
      .get('/api/customer-profiles/11111111-1111-4111-8111-111111111111')
      .set('Authorization', makeAuth('internal_operations'));
    expect(res.status).toBe(404);
  });

  it('[SCN_API_RULE_1] [SCN_API_RULE_10] Role selection supports any combination or all three roles', () => {
    expect(resolveRoleClassification(['owner'])).toBe('owner');
    expect(resolveRoleClassification(['owner', 'landlord'])).toBe('owner_landlord');
    expect(resolveRoleClassification(['landlord', 'tenant'])).toBe('landlord_tenant');
    expect(resolveRoleClassification(['owner', 'tenant'])).toBe('owner_tenant');
    expect(resolveRoleClassification(['owner', 'landlord', 'tenant'])).toBe('all');
  });

  it('[SCN_API_RULE_2] [SCN_API_RULE_6] [SCN_API_RULE_7] [SCN_API_RULE_8] Enforces unique email, phone, and username', () => {
    expect(() =>
      validateCustomerUniqueness(
        { email: SAMPLE_PROFILE.email, mobile_number: '+971559999999', username: 'fresh_user' },
        [SAMPLE_PROFILE],
      ),
    ).toThrow(expect.objectContaining({ status: 409 }));
    expect(() =>
      validateCustomerUniqueness(
        { email: 'new@adnoc.ae', mobile_number: SAMPLE_PROFILE.mobile_number, username: 'fresh_user' },
        [SAMPLE_PROFILE],
      ),
    ).toThrow(expect.objectContaining({ status: 409 }));
    expect(() =>
      validateCustomerUniqueness(
        { email: 'new@adnoc.ae', mobile_number: '+971559999999', username: SAMPLE_PROFILE.username },
        [SAMPLE_PROFILE],
      ),
    ).toThrow(expect.objectContaining({ status: 409 }));
  });

  it('[SCN_API_RULE_3] [SCN_API_RULE_9] Stores secure document references and advances to document upload', () => {
    const result = validateDocumentReference({
      document_type: 'emirates_id',
      file_url: 'https://blob.adnoc.ae/kyc/eid-front.pdf',
      file_size_bytes: 120_000,
    });
    expect(result.accepted).toBe(true);
    expect(result.nextStep).toBe('identity_document_upload');
    expect(() =>
      validateDocumentReference({
        document_type: 'emirates_id',
        file_url: 'http://insecure.example/eid.pdf',
        file_size_bytes: 120_000,
      }),
    ).toThrow(expect.objectContaining({ status: 422 }));
  });

  it('[SCN_API_RULE_4] [SCN_API_RULE_5] Denies unlinked Gas Account with 403 and emits invoice access audit log', () => {
    const principal = { userId: 'u-1', role: 'customer', scopeId: SAMPLE_PROFILE.id };
    const audit = assertLinkedGasAccountAccess(['GAS-10004567'], 'GAS-10004567', principal);
    expect(audit.gasAccountId).toBe('GAS-10004567');
    expect(audit.action).toBe('TAX_INVOICE_ACCESS');

    expect(() =>
      assertLinkedGasAccountAccess(['GAS-10004567'], 'GAS-99999999', principal),
    ).toThrow(expect.objectContaining({ status: 403 }));
  });

  it('[SCN_API_RULE_11] Supports credential fallback when UAE PASS requires profile linking', () => {
    expect(resolveAuthFallback(false, true)).toEqual({ method: 'legacy_portal_fallback', allowed: true });
    expect(resolveAuthFallback(true, false)).toEqual({ method: 'uae_pass_pkce', allowed: true });
    expect(resolveAuthFallback(false, false)).toEqual({ method: 'denied', allowed: false });
  });

  it('[SCN_API_RULE_12] Returns inline validation error on incorrect 6-digit OTP submission', () => {
    expect(verifyOtpSubmission('482910', '482910')).toEqual({ verified: true, error: null });
    const failed = verifyOtpSubmission('482910', '000000');
    expect(failed.verified).toBe(false);
    expect(failed.error).toContain('Invalid');
  });
});
