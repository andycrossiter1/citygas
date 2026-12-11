import crypto from 'crypto';
import {
  CreateCommunicationDispatchLogSchema,
  UpdateCommunicationDispatchLogSchema,
  type ClefTelemetryEvent,
  type CommunicationDispatchLog,
  type Principal,
} from '@second-portal-stage-1/common';
import { dbPool } from '../db/pool';
import { assertValidUuid, HttpError } from '../routes/httpErrors';

const TABLE = 'internal_back_office_operations.communication_dispatch_logs';
const PRIVILEGED_ROLES = new Set([
  'internal_operations',
  'admin',
  'back_office_support_agent',
  'back_office_billing_supervisor',
]);

export function containsSensitiveSecret(value: string | null | undefined): boolean {
  if (!value) return false;
  const compactPan = value.replace(/(?<=\d)[\s-]+(?=\d)/g, '');
  if (/(?<!\d)\d{13,19}(?!\d)/.test(compactPan)) return true;
  if (/\botp\b[^\d]{0,10}\d{6}\b/i.test(value)) return true;
  return false;
}

export function buildClefTelemetryPayload(
  log: CommunicationDispatchLog,
  serviceOrigin = 'second-portal-stage-1-api',
): ClefTelemetryEvent {
  if (containsSensitiveSecret(log.error_message) || containsSensitiveSecret(log.recipient_destination)) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'Sensitive cardholder PAN or plain OTP not allowed');
  }
  return {
    '@t': log.created_at,
    '@mt': `Dispatch ${log.channel} status=${log.dispatch_status} ref=${log.external_reference_id ?? 'none'}`,
    '@l': log.dispatch_status === 'FAILED' ? 'Error' : 'Information',
    traceId: log.trace_id ?? crypto.randomUUID(),
    correlationId: log.correlation_id ?? crypto.randomUUID(),
    serviceOrigin,
  };
}

function isPrivileged(principal: Principal): boolean {
  return PRIVILEGED_ROLES.has(principal.role.toLowerCase());
}

function assertRecordAccess(record: CommunicationDispatchLog, principal: Principal): void {
  if (isPrivileged(principal)) return;
  if (record.customer_profile_id && record.customer_profile_id !== principal.scopeId) {
    throw new HttpError(403, 'FORBIDDEN', 'Cross-scope access denied');
  }
}

export async function listCommunicationDispatchLogs(
  principal: Principal,
): Promise<CommunicationDispatchLog[]> {
  if (isPrivileged(principal)) {
    const res = await dbPool.query(`SELECT * FROM ${TABLE} ORDER BY created_at DESC LIMIT 100`);
    return res.rows as CommunicationDispatchLog[];
  }
  const res = await dbPool.query(
    `SELECT * FROM ${TABLE} WHERE customer_profile_id = $1 ORDER BY created_at DESC LIMIT 100`,
    [principal.scopeId],
  );
  return res.rows as CommunicationDispatchLog[];
}

export async function getCommunicationDispatchLogById(
  id: string,
  principal: Principal,
): Promise<CommunicationDispatchLog> {
  assertValidUuid(id);
  const res = await dbPool.query(`SELECT * FROM ${TABLE} WHERE id = $1`, [id]);
  const row = res.rows[0] as CommunicationDispatchLog | undefined;
  if (!row) throw new HttpError(404, 'NOT_FOUND', 'Communication dispatch log not found');
  assertRecordAccess(row, principal);
  return row;
}

export async function createCommunicationDispatchLog(
  rawBody: unknown,
  principal: Principal,
): Promise<CommunicationDispatchLog> {
  const input = CreateCommunicationDispatchLogSchema.parse(rawBody);
  if (containsSensitiveSecret(input.error_message)) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'Sensitive cardholder PAN or plain OTP not allowed');
  }
  const ownerId = isPrivileged(principal)
    ? input.customer_profile_id
    : (input.customer_profile_id ?? principal.scopeId);
  if (!isPrivileged(principal) && ownerId !== principal.scopeId) {
    throw new HttpError(403, 'FORBIDDEN', 'Cannot create dispatch log for another customer');
  }
  const id = crypto.randomUUID();
  const createdAt = input.created_at ?? new Date().toISOString();
  const res = await dbPool.query(
    `INSERT INTO ${TABLE} (
      id, channel, correlation_id, created_at, customer_profile_id,
      dispatched_at, dispatch_status, error_message, external_reference_id,
      recipient_destination, trace_id
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    [
      id,
      input.channel,
      input.correlation_id ?? crypto.randomUUID(),
      createdAt,
      ownerId,
      input.dispatched_at,
      input.dispatch_status,
      input.error_message,
      input.external_reference_id,
      input.recipient_destination,
      input.trace_id ?? crypto.randomUUID(),
    ],
  );
  return res.rows[0] as CommunicationDispatchLog;
}

export async function updateCommunicationDispatchLog(
  id: string,
  rawBody: unknown,
  principal: Principal,
): Promise<CommunicationDispatchLog> {
  const existing = await getCommunicationDispatchLogById(id, principal);
  const patch = UpdateCommunicationDispatchLogSchema.parse(rawBody);
  if (containsSensitiveSecret(patch.error_message)) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'Sensitive cardholder PAN or plain OTP not allowed');
  }
  const merged = { ...existing, ...patch };
  const res = await dbPool.query(
    `UPDATE ${TABLE} SET
      channel = $2, correlation_id = $3, dispatched_at = $4,
      dispatch_status = $5, error_message = $6, external_reference_id = $7,
      recipient_destination = $8, trace_id = $9
     WHERE id = $1 RETURNING *`,
    [
      id,
      merged.channel,
      merged.correlation_id,
      merged.dispatched_at,
      merged.dispatch_status,
      merged.error_message,
      merged.external_reference_id,
      merged.recipient_destination,
      merged.trace_id,
    ],
  );
  return res.rows[0] as CommunicationDispatchLog;
}

export async function deleteCommunicationDispatchLog(
  id: string,
  principal: Principal,
): Promise<void> {
  await getCommunicationDispatchLogById(id, principal);
  await dbPool.query(`DELETE FROM ${TABLE} WHERE id = $1`, [id]);
}
