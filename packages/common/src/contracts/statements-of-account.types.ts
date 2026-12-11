import { z } from 'zod';

export const StatementReadingSourceSchema = z.enum(['ESTIMATED', 'ACTUAL']);
export type StatementReadingSource = z.infer<typeof StatementReadingSourceSchema>;

export const StatementStatusSchema = z.enum([
  'DRAFT',
  'FINALIZED',
  'PAID',
  'REFUND_PENDING',
  'LOCKED_FOR_PAYMENT',
]);
export type StatementStatus = z.infer<typeof StatementStatusSchema>;

export const StatementOfAccountSchema = z.object({
  id: z.string().uuid(),
  billing_period_end: z.string().min(1).max(32),
  consumption_amount: z.number().finite(),
  disconnection_fee: z.number().finite(),
  final_balance: z.number().finite(),
  meter_reading_id: z.string().uuid(),
  reading_source: StatementReadingSourceSchema,
  refund_iban: z.string().max(34).nullable(),
  security_deposit_offset: z.number().finite(),
  statement_status: StatementStatusSchema,
  unpaid_balance: z.number().finite(),
  variance_adjustment_amount: z.number().finite(),
  vat_amount: z.number().finite(),
});
export type StatementOfAccount = z.infer<typeof StatementOfAccountSchema>;

export const CreateStatementOfAccountSchema = StatementOfAccountSchema.omit({
  id: true,
});
export type CreateStatementOfAccountInput = z.infer<typeof CreateStatementOfAccountSchema>;
