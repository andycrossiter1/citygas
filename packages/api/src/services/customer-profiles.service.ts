import crypto from 'crypto';
import {
  CreateCustomerProfileSchema,
  UpdateCustomerProfileSchema,
  type CustomerProfile,
} from '@second-portal-stage-1/common';
import { dbPool } from '../db/pool';
import { assertValidUuid, HttpError } from '../routes/httpErrors';
import { validateCustomerUniqueness } from './customer-profiles.rules';

export * from './customer-profiles.rules';

const TABLE = 'customer_identity.customer_profiles';

export async function listCustomerProfiles(): Promise<CustomerProfile[]> {
  const res = await dbPool.query(`SELECT * FROM ${TABLE} ORDER BY created_at DESC LIMIT 100`);
  return res.rows as CustomerProfile[];
}

export async function getCustomerProfileById(id: string): Promise<CustomerProfile> {
  assertValidUuid(id);
  const res = await dbPool.query(`SELECT * FROM ${TABLE} WHERE id = $1`, [id]);
  const row = res.rows[0] as CustomerProfile | undefined;
  if (!row) throw new HttpError(404, 'NOT_FOUND', 'Customer profile not found');
  return row;
}

function buildCustomerInsertParams(
  id: string,
  now: string,
  input: ReturnType<typeof CreateCustomerProfileSchema.parse>,
): unknown[] {
  return [
    id, input.account_status, now, input.create_password, input.email, input.emirates_id_number,
    input.failed_login_attempts, input.full_name, input.is_otp_verified, input.is_terms_accepted,
    input.landline_number, input.locked_until, input.mobile_number, input.nationality,
    input.password_hash, input.registration_password, input.role_classification,
    input.uae_pass_uuid, now, input.username,
  ];
}

export async function createCustomerProfile(rawBody: unknown): Promise<CustomerProfile> {
  const input = CreateCustomerProfileSchema.parse(rawBody);
  const existing = await dbPool.query(
    `SELECT email, mobile_number, username FROM ${TABLE} WHERE username = $1 OR email = $2 OR mobile_number = $3`,
    [input.username, input.email, input.mobile_number],
  );
  validateCustomerUniqueness(
    input,
    existing.rows as Array<{ email: string; mobile_number: string; username: string }>,
  );

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const res = await dbPool.query(
    `INSERT INTO ${TABLE} (
      id, account_status, created_at, create_password, email, emirates_id_number,
      failed_login_attempts, full_name, is_otp_verified, is_terms_accepted,
      landline_number, locked_until, mobile_number, nationality, password_hash,
      registration_password, role_classification, uae_pass_uuid, updated_at, username
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20) RETURNING *`,
    buildCustomerInsertParams(id, now, input),
  );
  return res.rows[0] as CustomerProfile;
}

export async function updateCustomerProfile(
  id: string,
  rawBody: unknown,
): Promise<CustomerProfile> {
  const existing = await getCustomerProfileById(id);
  const patch = UpdateCustomerProfileSchema.parse(rawBody);
  const merged = { ...existing, ...patch, updated_at: new Date().toISOString() };
  const res = await dbPool.query(
    `UPDATE ${TABLE} SET
      account_status = $2, email = $3, full_name = $4, is_otp_verified = $5,
      is_terms_accepted = $6, landline_number = $7, locked_until = $8,
      mobile_number = $9, nationality = $10, role_classification = $11,
      updated_at = $12, username = $13
     WHERE id = $1 RETURNING *`,
    [
      id,
      merged.account_status,
      merged.email,
      merged.full_name,
      merged.is_otp_verified,
      merged.is_terms_accepted,
      merged.landline_number,
      merged.locked_until,
      merged.mobile_number,
      merged.nationality,
      merged.role_classification,
      merged.updated_at,
      merged.username,
    ],
  );
  return res.rows[0] as CustomerProfile;
}

export async function deleteCustomerProfile(id: string): Promise<void> {
  await getCustomerProfileById(id);
  await dbPool.query(`DELETE FROM ${TABLE} WHERE id = $1`, [id]);
}
