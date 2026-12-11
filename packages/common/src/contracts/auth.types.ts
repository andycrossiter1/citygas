import { z } from 'zod';

export const PrincipalSchema = z.object({
  userId: z.string().min(1),
  role: z.string().min(1),
  scopeId: z.string().min(1),
});
export type Principal = z.infer<typeof PrincipalSchema>;

export const SessionClaimsSchema = z.object({
  sub: z.string().min(1),
  role: z.string().min(1),
  scopeId: z.string().min(1),
  iat: z.number().int(),
  exp: z.number().int(),
});
export type SessionClaims = z.infer<typeof SessionClaimsSchema>;
