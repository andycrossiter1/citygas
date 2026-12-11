import { PaymentSettlementSchema } from '@second-portal-stage-1/common';
import { runMigrations } from '../migrate';
import {
  assertForeignKeyConstraint,
  assertNotNullColumn,
  createMockMigrationClient,
  readMigrationSql,
} from '../ddlTestHelper';

const VALID_PAYMENT_SETTLEMENT = {
  id: 'f1010000-0001-4000-8000-000000000001',
  amount: 147,
  status: 'SETTLED' as const,
  currency: 'AED',
  bank_name: 'First Abu Dhabi Bank',
  payer_email: 'ahmed.almansoori@adnocdistribution.ae',
  payer_phone: '+971501234567',
  receipt_url: 'https://billing.adnoc.ae/receipts/2024/RCPT-2024-00101.pdf',
  payment_date: '2024-02-02T09:15:30Z',
  payment_type: 'FULL_BILL' as const,
  ccnb_posted_at: '2024-02-02T09:16:05Z',
  payment_method: 'CARD' as const,
  receipt_number: 'RCPT-2024-00101',
  bank_swift_code: 'NBADAEAA',
  is_3ds_verified: true,
  payment_channel: 'AUTHENTICATED_PORTAL' as const,
  bank_branch_name: 'Abu Dhabi Main',
  gateway_order_id: 'MAG-ORD-2024-001091',
  gateway_error_code: 'REF-1001',
  ccnb_posting_status: 'POSTED' as const,
  transaction_reference: 'TXN-2024-88401',
  statement_of_account_id: 'b1010000-0001-4000-8000-000000000001',
  gateway_settlement_token: 'tok_sec_fab_91a0b3e7f411',
};

describe('SECP-17 PaymentSettlement Schema (1 table)', () => {
  it('[SCN_SCHEMA_VALID_SEED] Seed payment_settlements executes migration cleanly', async () => {
    const sql = readMigrationSql('payment-settlements.sql');
    const { client } = createMockMigrationClient();
    const res = await runMigrations(client);

    expect(res.errors).toBe(0);
    expect(res.applied).toContain('payment-settlements.sql');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS payment_settlement.payment_settlements');
    expect(() =>
      assertNotNullColumn(
        sql,
        'payment_settlement.payment_settlements',
        'amount',
        VALID_PAYMENT_SETTLEMENT,
      ),
    ).not.toThrow();
  });

  it('[SCN_SCHEMA_NOT_NULL] Enforces NOT NULL payment_settlements.amount with SQLSTATE 23502', () => {
    const sql = readMigrationSql('payment-settlements.sql');
    const invalidRow = { ...VALID_PAYMENT_SETTLEMENT, amount: null };

    expect(() =>
      assertNotNullColumn(sql, 'payment_settlement.payment_settlements', 'amount', invalidRow),
    ).toThrow(expect.objectContaining({ code: '23502' }));
  });

  it('[SCN_SCHEMA_FK_1] Enforces FK payment_settlements.statement_of_account_id (23503 & ON DELETE SET NULL)', () => {
    const sql = readMigrationSql('payment-settlements.sql');
    const statements = new Set([VALID_PAYMENT_SETTLEMENT.statement_of_account_id]);

    expect(() =>
      assertForeignKeyConstraint(
        sql,
        'payment_settlement.payment_settlements',
        'statement_of_account_id',
        'billing.statements_of_account(id)',
        'SET NULL',
        statements,
        '00000000-0000-0000-0000-000000000000',
      ),
    ).toThrow(expect.objectContaining({ code: '23503' }));
  });

  it('[SCN_SCHEMA_ZOD_CONTRACT] Validates Zod schema for PaymentSettlement', () => {
    expect(PaymentSettlementSchema.parse(VALID_PAYMENT_SETTLEMENT)).toEqual(
      VALID_PAYMENT_SETTLEMENT,
    );
    expect(() =>
      PaymentSettlementSchema.parse({ ...VALID_PAYMENT_SETTLEMENT, payment_method: 'CASH' }),
    ).toThrow();
    expect(() =>
      PaymentSettlementSchema.parse({ ...VALID_PAYMENT_SETTLEMENT, status: 'REVERSED' }),
    ).toThrow();
  });
});
