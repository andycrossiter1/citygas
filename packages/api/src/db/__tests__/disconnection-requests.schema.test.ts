import { DisconnectionRequestSchema } from '@second-portal-stage-1/common';
import { runMigrations } from '../migrate';
import {
  assertForeignKeyConstraint,
  assertNotNullColumn,
  createMockMigrationClient,
  readMigrationSql,
} from '../ddlTestHelper';

const VALID_DISCONNECTION_REQUEST = {
  id: 'd333c3d4-3001-4401-ad01-cc3000000001',
  premise_id: '7b0a8812-a1f4-42b5-829d-48a581309f01',
  refund_iban: 'AE290330000000012345678',
  final_meter_reading: 1350.25,
  disconnection_status: 'completed' as const,
  scheduled_disconnection_date: '2024-04-10',
};

describe('SECP-11 DisconnectionRequest Schema (1 table)', () => {
  it('[SCN_SCHEMA_VALID_SEED] Seed disconnection_requests executes migration cleanly', async () => {
    const sql = readMigrationSql('disconnection-requests.sql');
    const { client } = createMockMigrationClient();
    const res = await runMigrations(client);

    expect(res.errors).toBe(0);
    expect(res.applied).toContain('disconnection-requests.sql');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS gas_service_lifecycle.disconnection_requests');
    expect(() =>
      assertNotNullColumn(
        sql,
        'gas_service_lifecycle.disconnection_requests',
        'disconnection_status',
        VALID_DISCONNECTION_REQUEST,
      ),
    ).not.toThrow();
  });

  it('[SCN_SCHEMA_NOT_NULL] Enforces NOT NULL disconnection_requests.disconnection_status with SQLSTATE 23502', () => {
    const sql = readMigrationSql('disconnection-requests.sql');
    const invalidRow = { ...VALID_DISCONNECTION_REQUEST, disconnection_status: null };

    expect(() =>
      assertNotNullColumn(
        sql,
        'gas_service_lifecycle.disconnection_requests',
        'disconnection_status',
        invalidRow,
      ),
    ).toThrow(expect.objectContaining({ code: '23502' }));
  });

  it('[SCN_SCHEMA_FK_1] Enforces FK disconnection_requests.premise_id (23503 & ON DELETE RESTRICT)', () => {
    const sql = readMigrationSql('disconnection-requests.sql');
    const premises = new Set([VALID_DISCONNECTION_REQUEST.premise_id]);

    expect(() =>
      assertForeignKeyConstraint(
        sql,
        'gas_service_lifecycle.disconnection_requests',
        'premise_id',
        'gas_service_lifecycle.premises(id)',
        'RESTRICT',
        premises,
        '00000000-0000-0000-0000-000000000000',
      ),
    ).toThrow(expect.objectContaining({ code: '23503' }));
  });

  it('[SCN_SCHEMA_ZOD_CONTRACT] Validates Zod schema for DisconnectionRequest', () => {
    expect(DisconnectionRequestSchema.parse(VALID_DISCONNECTION_REQUEST)).toEqual(
      VALID_DISCONNECTION_REQUEST,
    );
    expect(() =>
      DisconnectionRequestSchema.parse({
        ...VALID_DISCONNECTION_REQUEST,
        disconnection_status: 'invalid',
      }),
    ).toThrow();
  });
});
