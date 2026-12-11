import crypto from 'crypto';
import { SessionClaimsSchema, type Principal } from '@second-portal-stage-1/common';

const DEFAULT_DEV_SECRET = 'second-portal-stage-1-dev-jwt-secret';
const JWT_HEADER_B64 = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString(
  'base64url',
);

export interface SignTokenOptions {
  expiresInSeconds?: number;
  secret?: string;
}

export function resolveJwtSecret(env: NodeJS.ProcessEnv = process.env): string {
  const configured = env.JWT_SECRET?.trim();
  if (configured) return configured;
  if (env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be configured in production');
  }
  return DEFAULT_DEV_SECRET;
}

function computeSignature(signingInput: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(signingInput).digest('base64url');
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function signSessionToken(principal: Principal, options: SignTokenOptions = {}): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const ttl = options.expiresInSeconds ?? 3600;
  const payload = {
    sub: principal.userId,
    role: principal.role,
    scopeId: principal.scopeId,
    iat: nowSec,
    exp: nowSec + ttl,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signingInput = `${JWT_HEADER_B64}.${payloadB64}`;
  const sig = computeSignature(signingInput, options.secret ?? resolveJwtSecret());
  return `${signingInput}.${sig}`;
}

export function verifySessionToken(token: string, secret?: string): Principal | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, signatureB64] = parts;
  if (!headerB64 || !payloadB64 || !signatureB64) return null;

  const expectedSig = computeSignature(`${headerB64}.${payloadB64}`, secret ?? resolveJwtSecret());
  if (!safeEqual(signatureB64, expectedSig)) return null;

  try {
    const raw = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    const parsed = SessionClaimsSchema.safeParse(raw);
    if (!parsed.success) return null;
    if (parsed.data.exp <= Math.floor(Date.now() / 1000)) return null;
    return {
      userId: parsed.data.sub,
      role: parsed.data.role,
      scopeId: parsed.data.scopeId,
    };
  } catch {
    return null;
  }
}
