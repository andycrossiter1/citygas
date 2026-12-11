import express from 'express';
import request from 'supertest';
import {
  requireRoles,
  requireScopeMatch,
  signSessionToken,
  verifyAuth,
  type AuthenticatedRequest,
} from '../auth';

function buildAuthTestApp() {
  const app = express();
  app.get('/protected', verifyAuth, (req: AuthenticatedRequest, res) => {
    res.status(200).json({ principal: req.principal });
  });
  app.get(
    '/admin-only',
    verifyAuth,
    requireRoles(['admin', 'back_office_billing_supervisor']),
    (req: AuthenticatedRequest, res) => {
      res.status(200).json({ ok: true, principal: req.principal });
    },
  );
  app.get(
    '/scoped/:scopeId',
    verifyAuth,
    requireScopeMatch((req) => req.params.scopeId),
    (req: AuthenticatedRequest, res) => {
      res.status(200).json({ ok: true, scopeId: req.principal?.scopeId });
    },
  );
  return app;
}

describe('SECP-2 Foundation Authentication, Session & RBAC Policy (jwt_rbac)', () => {
  it('[FND-AUTH-401] Rejects missing, malformed, tampered, or expired token with status 401', async () => {
    const app = buildAuthTestApp();

    const missing = await request(app).get('/protected');
    expect(missing.status).toBe(401);

    const malformed = await request(app)
      .get('/protected')
      .set('Authorization', 'Bearer not-a-valid-jwt');
    expect(malformed.status).toBe(401);

    const validToken = signSessionToken(
      { userId: 'usr-1', role: 'customer', scopeId: 'acc-100' },
      { expiresInSeconds: 300 },
    );
    const tampered = `${validToken.slice(0, -4)}AAAA`;
    const tamperedRes = await request(app)
      .get('/protected')
      .set('Authorization', `Bearer ${tampered}`);
    expect(tamperedRes.status).toBe(401);

    const expiredToken = signSessionToken(
      { userId: 'usr-1', role: 'customer', scopeId: 'acc-100' },
      { expiresInSeconds: -10 },
    );
    const expiredRes = await request(app)
      .get('/protected')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(expiredRes.status).toBe(401);
  });

  it('[FND-AUTH-403] Rejects disallowed role and cross-scope access with status 403', async () => {
    const app = buildAuthTestApp();
    const customerToken = signSessionToken({
      userId: 'usr-cust-1',
      role: 'customer',
      scopeId: 'acc-100',
    });

    const roleRes = await request(app)
      .get('/admin-only')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(roleRes.status).toBe(403);

    const scopeRes = await request(app)
      .get('/scoped/acc-999')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(scopeRes.status).toBe(403);
  });

  it('[FND-AUTH-200] Attaches req.principal for valid JWT and allows permitted roles', async () => {
    const app = buildAuthTestApp();
    const supervisorToken = signSessionToken({
      userId: 'usr-sup-1',
      role: 'back_office_billing_supervisor',
      scopeId: 'org-adnoc',
    });

    const protectedRes = await request(app)
      .get('/protected')
      .set('Authorization', `Bearer ${supervisorToken}`);
    expect(protectedRes.status).toBe(200);
    expect(protectedRes.body.principal).toEqual({
      userId: 'usr-sup-1',
      role: 'back_office_billing_supervisor',
      scopeId: 'org-adnoc',
    });

    const adminRes = await request(app)
      .get('/admin-only')
      .set('Authorization', `Bearer ${supervisorToken}`);
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.ok).toBe(true);

    const scopedRes = await request(app)
      .get('/scoped/org-adnoc')
      .set('Authorization', `Bearer ${supervisorToken}`);
    expect(scopedRes.status).toBe(200);
    expect(scopedRes.body.scopeId).toBe('org-adnoc');
  });
});
