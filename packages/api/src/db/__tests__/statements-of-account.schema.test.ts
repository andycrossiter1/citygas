import { StatementOfAccountSchema } from '@second-portal-stage-1/common';
import { runMigrations } from '../migrate';
import {
  assertForeignKeyConstraint,
  assertNotNullColumn,
  createMockMigrationClient,
  readMigrationSql,
} from '../ddlTestHelper';

const VALID_STATEMENT = {
  id: 'b1010000-0001-4000-8000-000000000001',
  vat_amount: 7,
  refund_iban: 'Refund Iban 1',
  final_balance: 0,
  reading_source: 'ACTUAL' as const,
  unpaid_balance: 0,
  meter_reading_id: 'e111a1b2-1001-4401-8b01-aa1000000001',
  statement_status: 'PAID' as const,
  disconnection_fee: 0,
  billing_period_end: '2024-01-31',
  consumption_amount: 140,
  security_deposit_offset: 0,
  variance_adjustment_amount: 0,
};

describe('SECP-21 StatementOfAccount Schema (1 table)', () => {
  it('[SCN_SCHEMA_VALID_SEED] Seed statements_of_account executes migration cleanly', async () => {
    const sql = readMigrationSql('statements-of-account.sql');
    const { client } = createMockMigrationClient();
    const res = await runMigrations(client);

    expect(res.errors).toBe(0);
    expect(res.applied).toContain('statements-of-account.sql');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS billing.statements_of_account');
    expect(() =>
      assertNotNullColumn(
        sql,
        'billing.statements_of_account',
        'billing_period_end',
        VALID_STATEMENT,
      ),
    ).not.toThrow();
  });

  it('[SCN_SCHEMA_NOT_NULL] Enforces NOT NULL statements_of_account.billing_period_end with SQLSTATE 23502', () => {
    const sql = readMigrationSql('statements-of-account.sql');
    const invalidRow = { ...VALID_STATEMENT, billing_period_end: null };

    expect(() =>
      assertNotNullColumn(sql, 'billing.statements_of_account', 'billing_period_end', invalidRow),
    ).toThrow(expect.objectContaining({ code: '23502' }));
  });

  it('[SCN_SCHEMA_FK_1] Enforces FK statements_of_account.meter_reading_id (23503 & ON DELETE RESTRICT)', () => {
    const sql = readMigrationSql('statements-of-account.sql');
    const readings = new Set([VALID_STATEMENT.meter_reading_id]);

    expect(() =>
      assertForeignKeyConstraint(
        sql,
        'billing.statements_of_account',
        'meter_reading_id',
        'billing.meter_readings(id)',
        'RESTRICT',
        readings,
        '00000000-0000-0000-0000-000000000000',
      ),
    ).toThrow(expect.objectContaining({ code: '23503' }));
  });

  it('[SCN_SCHEMA_ZOD_CONTRACT] Validates Zod schema for StatementOfAccount', () => {
    expect(StatementOfAccountSchema.parse(VALID_STATEMENT)).toEqual(VALID_STATEMENT);
    expect(() =>
      StatementOfAccountSchema.parse({ ...VALID_STATEMENT, statement_status: 'VOID' }),
    ).toThrow();
    expect(() =>
      StatementOfAccountSchema.parse({ ...VALID_STATEMENT, reading_source: 'UNKNOWN' }),
    ).toThrow();
  });
});
