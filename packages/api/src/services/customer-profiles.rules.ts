import type { Principal, RoleClassification } from '@second-portal-stage-1/common';
import { HttpError } from '../routes/httpErrors';

export type BaseCustomerRole = 'owner' | 'landlord' | 'tenant';

export function resolveRoleClassification(roles: readonly BaseCustomerRole[]): RoleClassification {
  const unique = new Set(roles);
  const hasOwner = unique.has('owner');
  const hasLandlord = unique.has('landlord');
  const hasTenant = unique.has('tenant');
  if (hasOwner && hasLandlord && hasTenant) return 'all';
  if (hasOwner && hasLandlord) return 'owner_landlord';
  if (hasLandlord && hasTenant) return 'landlord_tenant';
  if (hasOwner && hasTenant) return 'owner_tenant';
  if (hasOwner) return 'owner';
  if (hasLandlord) return 'landlord';
  if (hasTenant) return 'tenant';
  throw new HttpError(422, 'VALIDATION_ERROR', 'At least one customer role must be selected');
}

export function validateCustomerUniqueness(
  candidate: { email: string; mobile_number: string; username: string },
  existingAccounts: ReadonlyArray<{ email: string; mobile_number: string; username: string }>,
): void {
  const email = candidate.email.trim().toLowerCase();
  const phone = candidate.mobile_number.trim();
  const username = candidate.username.trim().toLowerCase();

  for (const row of existingAccounts) {
    if (row.username.trim().toLowerCase() === username) {
      throw new HttpError(409, 'CONFLICT', 'Username already exists');
    }
    if (row.email.trim().toLowerCase() === email) {
      throw new HttpError(409, 'CONFLICT', 'Email address is already registered');
    }
    if (row.mobile_number.trim() === phone) {
      throw new HttpError(409, 'CONFLICT', 'Mobile number is already registered');
    }
  }
}

export function validateDocumentReference(doc: {
  document_type: string;
  file_url: string;
  file_size_bytes: number;
}): { accepted: boolean; nextStep: 'identity_document_upload' } {
  if (!doc.file_url.startsWith('https://')) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'Document storage reference must use HTTPS');
  }
  if (doc.file_size_bytes <= 0 || doc.file_size_bytes > 10 * 1024 * 1024) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'Document size exceeds permitted limit');
  }
  return { accepted: true, nextStep: 'identity_document_upload' };
}

export function assertLinkedGasAccountAccess(
  linkedGasAccountIds: readonly string[],
  requestedGasAccountId: string,
  principal: Principal,
): { action: 'TAX_INVOICE_ACCESS'; actorId: string; gasAccountId: string; accessedAt: string } {
  if (!linkedGasAccountIds.includes(requestedGasAccountId)) {
    throw new HttpError(
      403,
      'FORBIDDEN',
      'Access denied: Gas Account ID is not linked to authenticated customer',
    );
  }
  return {
    action: 'TAX_INVOICE_ACCESS',
    actorId: principal.userId,
    gasAccountId: requestedGasAccountId,
    accessedAt: new Date().toISOString(),
  };
}

export function resolveAuthFallback(
  uaePassActive: boolean,
  hasLegacyCredentials: boolean,
): { method: 'uae_pass_pkce' | 'legacy_portal_fallback' | 'denied'; allowed: boolean } {
  if (uaePassActive) return { method: 'uae_pass_pkce', allowed: true };
  if (hasLegacyCredentials) return { method: 'legacy_portal_fallback', allowed: true };
  return { method: 'denied', allowed: false };
}

export function verifyOtpSubmission(
  expectedCode: string,
  submittedCode: string,
): { verified: boolean; error: string | null } {
  if (!/^\d{6}$/.test(submittedCode) || expectedCode !== submittedCode) {
    return { verified: false, error: 'Invalid 6-digit verification code' };
  }
  return { verified: true, error: null };
}
