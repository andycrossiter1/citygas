import { z } from 'zod';

export const CcnbPostingStatusSchema = z.enum(['PENDING', 'POSTED', 'FAILED']);
export type CcnbPostingStatus = z.infer<typeof CcnbPostingStatusSchema>;

export const PaymentChannelSchema = z.enum([
  'QUICK_PAY',
  'AUTHENTICATED_PORTAL',
  'AUTO_DEBIT',
  'BANK_TRANSFER',
]);
export type PaymentChannel = z.infer<typeof PaymentChannelSchema>;

export const PaymentMethodSchema = z.enum(['CARD', 'APPLE_PAY', 'SAMSUNG_PAY']);
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

export const PaymentTypeSchema = z.enum([
  'FULL_BILL',
  'PARTIAL_PAYMENT',
  'SECURITY_DEPOSIT',
  'MOVE_OUT_SETTLEMENT',
]);
export type PaymentType = z.infer<typeof PaymentTypeSchema>;

export const PaymentSettlementStatusSchema = z.enum(['PENDING', 'SETTLED', 'FAILED']);
export type PaymentSettlementStatus = z.infer<typeof PaymentSettlementStatusSchema>;

export const PaymentSettlementSchema = z.object({
  id: z.string().uuid(),
  amount: z.number().finite(),
  bank_branch_name: z.string().max(255).nullable(),
  bank_name: z.string().max(255).nullable(),
  bank_swift_code: z.string().max(255).nullable(),
  ccnb_posted_at: z.string().datetime({ offset: true }).nullable(),
  ccnb_posting_status: CcnbPostingStatusSchema,
  currency: z.string().length(3),
  gateway_error_code: z.string().max(50).nullable(),
  gateway_order_id: z.string().max(100).nullable(),
  gateway_settlement_token: z.string().max(255).nullable(),
  is_3ds_verified: z.boolean(),
  payer_email: z.string().max(255).nullable(),
  payer_phone: z.string().max(20).nullable(),
  payment_channel: PaymentChannelSchema,
  payment_date: z.string().datetime({ offset: true }),
  payment_method: PaymentMethodSchema,
  payment_type: PaymentTypeSchema,
  receipt_number: z.string().max(100).nullable(),
  receipt_url: z.string().max(500).nullable(),
  statement_of_account_id: z.string().uuid().nullable(),
  status: PaymentSettlementStatusSchema,
  transaction_reference: z.string().min(1).max(100),
});
export type PaymentSettlement = z.infer<typeof PaymentSettlementSchema>;

export const CreatePaymentSettlementSchema = PaymentSettlementSchema.omit({
  id: true,
});
export type CreatePaymentSettlementInput = z.infer<typeof CreatePaymentSettlementSchema>;
