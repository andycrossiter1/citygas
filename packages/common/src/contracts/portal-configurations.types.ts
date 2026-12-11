import { z } from 'zod';

export const PortalConfigurationSchema = z.object({
  id: z.string().uuid(),
});
export type PortalConfiguration = z.infer<typeof PortalConfigurationSchema>;

export const CreatePortalConfigurationSchema = PortalConfigurationSchema.partial();
export type CreatePortalConfigurationInput = z.infer<typeof CreatePortalConfigurationSchema>;
