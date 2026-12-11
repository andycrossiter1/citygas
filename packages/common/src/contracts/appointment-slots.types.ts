import { z } from 'zod';

export const AppointmentBookingStatusSchema = z.enum([
  'offered',
  'confirmed',
  'reschedule_requested',
  'declined',
  'completed',
]);
export type AppointmentBookingStatus = z.infer<typeof AppointmentBookingStatusSchema>;

export const AppointmentClientTypeSchema = z.enum(['Individual', 'Corporate']);
export type AppointmentClientType = z.infer<typeof AppointmentClientTypeSchema>;

export const AppointmentTimeWindowSchema = z.enum(['morning', 'evening']);
export type AppointmentTimeWindow = z.infer<typeof AppointmentTimeWindowSchema>;

export const AppointmentSlotSchema = z.object({
  id: z.string().uuid(),
  appointment_date: z.string().min(1).max(32),
  booking_status: AppointmentBookingStatusSchema,
  client_type: AppointmentClientTypeSchema,
  crm_booking_reference: z.string().max(100).nullable(),
  disconnection_request_id: z.string().uuid(),
  time_window: AppointmentTimeWindowSchema,
});
export type AppointmentSlot = z.infer<typeof AppointmentSlotSchema>;

export const CreateAppointmentSlotSchema = AppointmentSlotSchema.omit({
  id: true,
});
export type CreateAppointmentSlotInput = z.infer<typeof CreateAppointmentSlotSchema>;
