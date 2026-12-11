import { z } from 'zod';

export const SupportTicketCategorySchema = z.enum([
  'Billing Issue',
  'Gas Supply Problem',
  'Payment Inquiry',
  'General Service Request',
]);
export type SupportTicketCategory = z.infer<typeof SupportTicketCategorySchema>;

export const CrmSyncStatusSchema = z.enum(['pending', 'synchronized', 'failed']);
export type CrmSyncStatus = z.infer<typeof CrmSyncStatusSchema>;

export const SupportTicketPrioritySchema = z.enum(['low', 'normal', 'high', 'urgent']);
export type SupportTicketPriority = z.infer<typeof SupportTicketPrioritySchema>;

export const ServiceJourneySchema = z.enum(['move_in', 'move_out', 'payment', 'support']);
export type ServiceJourney = z.infer<typeof ServiceJourneySchema>;

export const SupportTicketStatusSchema = z.enum([
  'open',
  'in_progress',
  'pending_customer_action',
  'resolved',
  'closed',
]);
export type SupportTicketStatus = z.infer<typeof SupportTicketStatusSchema>;

export const FeedbackTopicSchema = z.enum(['Suggestion', 'Complain', 'Praise', 'Other']);
export type FeedbackTopic = z.infer<typeof FeedbackTopicSchema>;

export const SupportTicketSchema = z.object({
  id: z.string().uuid(),
  attachment_url: z.string().max(500).nullable(),
  category: SupportTicketCategorySchema,
  created_at: z.string().datetime({ offset: true }),
  crm_case_reference: z.string().max(50).nullable(),
  crm_sync_status: CrmSyncStatusSchema,
  message: z.string().min(1),
  premise_id: z.string().uuid().nullable(),
  priority: SupportTicketPrioritySchema,
  rating: z.number().int().nullable(),
  request_details: z.string().min(1).max(255),
  resolved_at: z.string().datetime({ offset: true }).nullable(),
  service_journey: ServiceJourneySchema.nullable(),
  status: SupportTicketStatusSchema,
  ticket_number: z.string().min(1).max(32),
  updated_at: z.string().datetime({ offset: true }),
  what_is_your_feedback_about: FeedbackTopicSchema,
});
export type SupportTicket = z.infer<typeof SupportTicketSchema>;

export const CreateSupportTicketSchema = SupportTicketSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});
export type CreateSupportTicketInput = z.infer<typeof CreateSupportTicketSchema>;
