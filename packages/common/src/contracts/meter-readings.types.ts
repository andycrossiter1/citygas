import { z } from 'zod';

export const MeterReadingSourceSchema = z.enum([
  'ESTIMATED',
  'ACTUAL_CUSTOMER',
  'ACTUAL_TECHNICIAN',
  'SMART_METER',
]);
export type MeterReadingSource = z.infer<typeof MeterReadingSourceSchema>;

export const MeterReadingSchema = z.object({
  id: z.string().uuid(),
  exif_capture_timestamp: z.string().datetime({ offset: true }).nullable(),
  photo_url: z.string().nullable(),
  premise_id: z.string().uuid(),
  reading_source: MeterReadingSourceSchema,
  reading_timestamp: z.string().datetime({ offset: true }),
  reading_value: z.number().finite(),
});
export type MeterReading = z.infer<typeof MeterReadingSchema>;

export const CreateMeterReadingSchema = MeterReadingSchema.omit({
  id: true,
});
export type CreateMeterReadingInput = z.infer<typeof CreateMeterReadingSchema>;
