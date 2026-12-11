import type { NextFunction, Request, Response } from 'express';
import { PrincipalSchema, type Principal } from '@second-portal-stage-1/common';
import { signSessionToken, verifySessionToken, type SignTokenOptions } from './jwt';

export type { Principal, SignTokenOptions };
export { signSessionToken, verifySessionToken };

export interface AuthenticatedRequest extends Request {
  principal?: Principal;
}

function extractTestHeaderPrincipal(req: AuthenticatedRequest): Principal | null {
  if (process.env.NODE_ENV === 'production') return null;
  const userId = String(req.headers['x-test-user-id'] || '').trim();
  if (!userId) return null;
  const parsed = PrincipalSchema.safeParse({
    userId,
    role: String(req.headers['x-test-role'] || 'member').trim(),
    scopeId: String(req.headers['x-test-scope-id'] || 'default').trim(),
  });
  return parsed.success ? parsed.data : null;
}

function extractBearerPrincipal(req: AuthenticatedRequest): Principal | null {
  const header = String(req.headers.authorization || '').trim();
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token) return null;
  return verifySessionToken(token);
}

export function verifyAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const principal = extractBearerPrincipal(req) ?? extractTestHeaderPrincipal(req);
  if (!principal) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  req.principal = principal;
  next();
}

export function requireRoles(allowed: readonly string[]) {
  const normalized = new Set(allowed.map((role) => role.toLowerCase()));
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const role = req.principal?.role.toLowerCase();
    if (!role || !normalized.has(role)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    next();
  };
}

export function requireScopeMatch(extractScopeId: (req: AuthenticatedRequest) => string | undefined) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.principal) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (req.principal.role.toLowerCase() === 'admin') {
      next();
      return;
    }
    const targetScopeId = extractScopeId(req)?.trim();
    if (!targetScopeId || req.principal.scopeId !== targetScopeId) {
      res.status(403).json({ error: 'Forbidden: scope mismatch' });
      return;
    }
    next();
  };
}
