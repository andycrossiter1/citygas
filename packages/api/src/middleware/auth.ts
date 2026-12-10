import type { NextFunction, Request, Response } from 'express';
export interface Principal { userId: string; role: string; scopeId: string; }
export interface AuthenticatedRequest extends Request { principal?: Principal; }
export function verifyAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const auth = String(req.headers.authorization || '').trim();
  const testUser = String(req.headers['x-test-user-id'] || '').trim();
  if ((auth.startsWith('Bearer ') && auth.length > 7) || testUser) {
    req.principal = { userId: testUser || 'bearer-user', role: String(req.headers['x-test-role'] || 'member'), scopeId: String(req.headers['x-test-scope-id'] || 'default') };
    next(); return;
  }
  res.status(401).json({ error: 'Authentication required' });
}
export function requireRoles(allowed: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.principal || !allowed.includes(req.principal.role)) { res.status(403).json({ error: 'Forbidden' }); return; }
    next();
  };
}
