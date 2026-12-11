import { z } from 'zod';

export const DisconnectionStatusSchema = z.enum([
  'pending_final_read',
  'scheduled',
  'completed',
  'cancelled',
]);
export type DisconnectionStatus = z.infer<typeof DisconnectionStatusSchema>;

export const DisconnectionRequestSchema = z.object({
  id: z.string().uuid(),
  disconnection_status: DisconnectionStatusSchema,
  final_meter_reading: z.number().finite().nullable(),
  premise_id: z.string().uuid(),
  refund_iban: z.string().min(1).max(34),
  scheduled_disconnection_date: z.string().min(1).max(32),
});
export type DisconnectionRequest = z.infer<typeof DisconnectionRequestSchema>;

export const CreateDisconnectionRequestSchema = DisconnectionRequestSchema.omit({
  id: true,
});
export type CreateDisconnectionRequestInput = z.infer<typeof CreateDisconnectionRequestSchema>;
