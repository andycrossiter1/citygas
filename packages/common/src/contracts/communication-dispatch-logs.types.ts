import { z } from 'zod';

export const CommunicationChannelSchema = z.enum(['SMS', 'EMAIL']);
export type CommunicationChannel = z.infer<typeof CommunicationChannelSchema>;

export const CommunicationDispatchStatusSchema = z.enum([
  'PENDING',
  'DISPATCHED',
  'DELIVERED',
  'FAILED',
]);
export type CommunicationDispatchStatus = z.infer<typeof CommunicationDispatchStatusSchema>;

export const CommunicationDispatchLogSchema = z.object({
  id: z.string().uuid(),
  channel: CommunicationChannelSchema,
  correlation_id: z.string().max(100).nullable(),
  created_at: z.string().datetime({ offset: true }),
  customer_profile_id: z.string().uuid().nullable(),
  dispatched_at: z.string().datetime({ offset: true }).nullable(),
  dispatch_status: CommunicationDispatchStatusSchema,
  error_message: z.string().nullable(),
  external_reference_id: z.string().max(100).nullable(),
  recipient_destination: z.string().min(1).max(255),
  trace_id: z.string().max(100).nullable(),
});
export type CommunicationDispatchLog = z.infer<typeof CommunicationDispatchLogSchema>;

export const CreateCommunicationDispatchLogSchema = CommunicationDispatchLogSchema.omit({
  id: true,
}).extend({
  created_at: z.string().datetime({ offset: true }).optional(),
});
export type CreateCommunicationDispatchLogInput = z.infer<
  typeof CreateCommunicationDispatchLogSchema
>;

export const UpdateCommunicationDispatchLogSchema = CreateCommunicationDispatchLogSchema.partial();
export type UpdateCommunicationDispatchLogInput = z.infer<
  typeof UpdateCommunicationDispatchLogSchema
>;

export const ClefTelemetryEventSchema = z.object({
  '@t': z.string().datetime({ offset: true }),
  '@mt': z.string().min(1),
  '@l': z.enum(['Verbose', 'Debug', 'Information', 'Warning', 'Error', 'Fatal']).optional(),
  correlationId: z.string().max(100).optional(),
  traceId: z.string().max(100).optional(),
  serviceOrigin: z.string().min(1).optional(),
});
export type ClefTelemetryEvent = z.infer<typeof ClefTelemetryEventSchema>;
