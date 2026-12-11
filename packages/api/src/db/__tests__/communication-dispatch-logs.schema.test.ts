import { CommunicationDispatchLogSchema } from '@second-portal-stage-1/common';
import { runMigrations } from '../migrate';
import {
  assertForeignKeyConstraint,
  assertNotNullColumn,
  createMockMigrationClient,
  readMigrationSql,
} from '../ddlTestHelper';

const VALID_DISPATCH_LOG = {
  id: 'a1100001-0001-4000-8000-000000000001',
  channel: 'SMS' as const,
  trace_id: '00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01',
  created_at: '2024-01-15T08:30:05Z',
  dispatched_at: '2024-01-15T08:30:07Z',
  error_message: 'Error Message 1',
  correlation_id: 'CORR-OTP-20240115-001',
  dispatch_status: 'DELIVERED' as const,
  customer_profile_id: 'a4d3f521-4f93-4702-86ec-35071f008801',
  external_reference_id: 'ETISALAT-SMS-9918231',
  recipient_destination: '+97150****567',
};

describe('SECP-7 CommunicationDispatchLog Schema (1 table)', () => {
  it('[SCN_SCHEMA_VALID_SEED] Seed communication_dispatch_logs executes migration cleanly', async () => {
    const sql = readMigrationSql('communication-dispatch-logs.sql');
    const { client } = createMockMigrationClient();
    const res = await runMigrations(client);

    expect(res.errors).toBe(0);
    expect(res.applied).toContain('communication-dispatch-logs.sql');
    expect(sql).toContain(
      'CREATE TABLE IF NOT EXISTS internal_back_office_operations.communication_dispatch_logs',
    );
    expect(() =>
      assertNotNullColumn(
        sql,
        'internal_back_office_operations.communication_dispatch_logs',
        'channel',
        VALID_DISPATCH_LOG,
      ),
    ).not.toThrow();
  });

  it('[SCN_SCHEMA_NOT_NULL] Enforces NOT NULL communication_dispatch_logs.channel with SQLSTATE 23502', () => {
    const sql = readMigrationSql('communication-dispatch-logs.sql');
    const invalidRow = { ...VALID_DISPATCH_LOG, channel: null };

    expect(() =>
      assertNotNullColumn(
        sql,
        'internal_back_office_operations.communication_dispatch_logs',
        'channel',
        invalidRow,
      ),
    ).toThrow(expect.objectContaining({ code: '23502' }));
  });

  it('[SCN_SCHEMA_FK_1] Enforces FK communication_dispatch_logs.customer_profile_id (23503 & ON DELETE SET NULL)', () => {
    const sql = readMigrationSql('communication-dispatch-logs.sql');
    const parents = new Set([VALID_DISPATCH_LOG.customer_profile_id]);

    expect(() =>
      assertForeignKeyConstraint(
        sql,
        'internal_back_office_operations.communication_dispatch_logs',
        'customer_profile_id',
        'customer_identity.customer_profiles(id)',
        'SET NULL',
        parents,
        '00000000-0000-0000-0000-000000000000',
      ),
    ).toThrow(expect.objectContaining({ code: '23503' }));
  });

  it('[SCN_SCHEMA_ZOD_CONTRACT] Validates Zod schema for CommunicationDispatchLog', () => {
    expect(CommunicationDispatchLogSchema.parse(VALID_DISPATCH_LOG)).toEqual(VALID_DISPATCH_LOG);
    expect(() =>
      CommunicationDispatchLogSchema.parse({ ...VALID_DISPATCH_LOG, channel: 'PUSH' }),
    ).toThrow();
    expect(() =>
      CommunicationDispatchLogSchema.parse({ ...VALID_DISPATCH_LOG, dispatch_status: 'UNKNOWN' }),
    ).toThrow();
  });
});
