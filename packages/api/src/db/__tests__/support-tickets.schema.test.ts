import { SupportTicketSchema } from '@second-portal-stage-1/common';
import { runMigrations } from '../migrate';
import {
  assertForeignKeyConstraint,
  assertNotNullColumn,
  createMockMigrationClient,
  readMigrationSql,
} from '../ddlTestHelper';

const VALID_SUPPORT_TICKET = {
  id: 'f222b2c3-2001-4401-9c01-bb2000000001',
  rating: 4,
  status: 'resolved' as const,
  message:
    'February estimated consumption appears significantly higher than actual usage recorded on dial.',
  category: 'Billing Issue' as const,
  priority: 'normal' as const,
  created_at: '2024-03-02T10:15:30Z',
  premise_id: '7b0a8812-a1f4-42b5-829d-48a581309f01',
  updated_at: '2024-03-04T16:20:00Z',
  resolved_at: '2024-03-04T16:20:00Z',
  ticket_number: 'SR-481920',
  attachment_url: 'https://blob.adnoc.ae/support/attachments/invoice_dispute_1204.pdf',
  crm_sync_status: 'synchronized' as const,
  request_details: 'Customer disputing estimated billing amount against actual dial value.',
  service_journey: 'payment' as const,
  crm_case_reference: 'CAS-98124-M4K1',
  what_is_your_feedback_about: 'Complain' as const,
};

describe('SECP-23 SupportTicket Schema (1 table)', () => {
  it('[SCN_SCHEMA_VALID_SEED] Seed support_tickets executes migration cleanly', async () => {
    const sql = readMigrationSql('support-tickets.sql');
    const { client } = createMockMigrationClient();
    const res = await runMigrations(client);

    expect(res.errors).toBe(0);
    expect(res.applied).toContain('support-tickets.sql');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS customer_support.support_tickets');
    expect(() =>
      assertNotNullColumn(sql, 'customer_support.support_tickets', 'category', VALID_SUPPORT_TICKET),
    ).not.toThrow();
  });

  it('[SCN_SCHEMA_NOT_NULL] Enforces NOT NULL support_tickets.category with SQLSTATE 23502', () => {
    const sql = readMigrationSql('support-tickets.sql');
    const invalidRow = { ...VALID_SUPPORT_TICKET, category: null };

    expect(() =>
      assertNotNullColumn(sql, 'customer_support.support_tickets', 'category', invalidRow),
    ).toThrow(expect.objectContaining({ code: '23502' }));
  });

  it('[SCN_SCHEMA_FK_1] Enforces FK support_tickets.premise_id (23503 & ON DELETE SET NULL)', () => {
    const sql = readMigrationSql('support-tickets.sql');
    const premises = new Set([VALID_SUPPORT_TICKET.premise_id]);

    expect(() =>
      assertForeignKeyConstraint(
        sql,
        'customer_support.support_tickets',
        'premise_id',
        'gas_service_lifecycle.premises(id)',
        'SET NULL',
        premises,
        '00000000-0000-0000-0000-000000000000',
      ),
    ).toThrow(expect.objectContaining({ code: '23503' }));
  });

  it('[SCN_SCHEMA_ZOD_CONTRACT] Validates Zod schema for SupportTicket', () => {
    expect(SupportTicketSchema.parse(VALID_SUPPORT_TICKET)).toEqual(VALID_SUPPORT_TICKET);
    expect(() =>
      SupportTicketSchema.parse({ ...VALID_SUPPORT_TICKET, category: 'Invalid Category' }),
    ).toThrow();
    expect(() =>
      SupportTicketSchema.parse({ ...VALID_SUPPORT_TICKET, status: 'archived' }),
    ).toThrow();
  });
});
