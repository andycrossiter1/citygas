import crypto from 'crypto';
import {
  CreateOperationalReportSchema,
  UpdateOperationalReportSchema,
  type OperationalReport,
} from '@second-portal-stage-1/common';
import { dbPool } from '../db/pool';
import { assertValidUuid, HttpError } from '../routes/httpErrors';

const TABLE = 'internal_back_office_operations.operational_reports';
const BLOCKED_MOBILE_CHANNELS = new Set(['mobile', 'mobile_app', 'ios', 'android']);

export function isManualFallbackChannel(channel: string | undefined | null): boolean {
  const normalized = String(channel ?? '').trim().toLowerCase();
  return normalized === 'tamm' || normalized.startsWith('tamm_') || normalized.startsWith('tamm-');
}

export function assertAllowedBackOfficeChannel(channel: string | undefined | null): void {
  const normalized = String(channel ?? '').trim().toLowerCase();
  if (!normalized) return;
  if (BLOCKED_MOBILE_CHANNELS.has(normalized)) {
    throw new HttpError(
      403,
      'FORBIDDEN_CHANNEL',
      'Mobile requests cannot access internal back-office administrative endpoints',
    );
  }
  if (isManualFallbackChannel(normalized)) {
    throw new HttpError(
      403,
      'FORBIDDEN_CHANNEL',
      'Tamm government channels are manual fallback only with zero API integration',
    );
  }
}

export async function listOperationalReports(): Promise<OperationalReport[]> {
  const res = await dbPool.query(`SELECT * FROM ${TABLE} ORDER BY created_at DESC LIMIT 100`);
  return res.rows as OperationalReport[];
}

export async function getOperationalReportById(id: string): Promise<OperationalReport> {
  assertValidUuid(id);
  const res = await dbPool.query(`SELECT * FROM ${TABLE} WHERE id = $1`, [id]);
  const row = res.rows[0] as OperationalReport | undefined;
  if (!row) throw new HttpError(404, 'NOT_FOUND', 'Operational report not found');
  return row;
}

export async function createOperationalReport(rawBody: unknown): Promise<OperationalReport> {
  const input = CreateOperationalReportSchema.parse(rawBody);
  const id = crypto.randomUUID();
  const createdAt = input.created_at ?? new Date().toISOString();
  const res = await dbPool.query(
    `INSERT INTO ${TABLE} (
      id, artifact_url, created_at, executed_at, export_format,
      export_status, export_type, filter_end_at, filter_start_at, requested_by_actor_id
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
    [
      id,
      input.artifact_url,
      createdAt,
      input.executed_at,
      input.export_format,
      input.export_status,
      input.export_type,
      input.filter_end_at,
      input.filter_start_at,
      input.requested_by_actor_id,
    ],
  );
  return res.rows[0] as OperationalReport;
}

export async function updateOperationalReport(
  id: string,
  rawBody: unknown,
): Promise<OperationalReport> {
  const existing = await getOperationalReportById(id);
  const patch = UpdateOperationalReportSchema.parse(rawBody);
  const merged = { ...existing, ...patch };
  const res = await dbPool.query(
    `UPDATE ${TABLE} SET
      artifact_url = $2, executed_at = $3, export_format = $4,
      export_status = $5, export_type = $6, filter_end_at = $7,
      filter_start_at = $8, requested_by_actor_id = $9
     WHERE id = $1 RETURNING *`,
    [
      id,
      merged.artifact_url,
      merged.executed_at,
      merged.export_format,
      merged.export_status,
      merged.export_type,
      merged.filter_end_at,
      merged.filter_start_at,
      merged.requested_by_actor_id,
    ],
  );
  return res.rows[0] as OperationalReport;
}

export async function deleteOperationalReport(id: string): Promise<void> {
  await getOperationalReportById(id);
  await dbPool.query(`DELETE FROM ${TABLE} WHERE id = $1`, [id]);
}
