import { z } from 'zod';

export const OperationalReportFormatSchema = z.enum(['EXCEL', 'CSV', 'PDF']);
export type OperationalReportFormat = z.infer<typeof OperationalReportFormatSchema>;

export const OperationalReportStatusSchema = z.enum([
  'PENDING',
  'PROCESSING',
  'COMPLETED',
  'FAILED',
]);
export type OperationalReportStatus = z.infer<typeof OperationalReportStatusSchema>;

export const OperationalReportTypeSchema = z.enum([
  'CUSTOMER_REGISTRATION',
  'PAYMENT_RECONCILIATION',
  'USER_FEEDBACK',
]);
export type OperationalReportType = z.infer<typeof OperationalReportTypeSchema>;

export const OperationalReportSchema = z.object({
  id: z.string().uuid(),
  artifact_url: z.string().max(1000).nullable(),
  created_at: z.string().datetime({ offset: true }),
  executed_at: z.string().datetime({ offset: true }).nullable(),
  export_format: OperationalReportFormatSchema,
  export_status: OperationalReportStatusSchema,
  export_type: OperationalReportTypeSchema,
  filter_end_at: z.string().datetime({ offset: true }).nullable(),
  filter_start_at: z.string().datetime({ offset: true }).nullable(),
  requested_by_actor_id: z.string().uuid(),
});
export type OperationalReport = z.infer<typeof OperationalReportSchema>;

export const CreateOperationalReportSchema = OperationalReportSchema.omit({
  id: true,
}).extend({
  created_at: z.string().datetime({ offset: true }).optional(),
});
export type CreateOperationalReportInput = z.infer<typeof CreateOperationalReportSchema>;

export const UpdateOperationalReportSchema = CreateOperationalReportSchema.partial();
export type UpdateOperationalReportInput = z.infer<typeof UpdateOperationalReportSchema>;
