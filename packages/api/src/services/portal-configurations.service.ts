import crypto from 'crypto';
import {
  CreatePortalConfigurationSchema,
  UpdatePortalConfigurationSchema,
  type PortalConfiguration,
} from '@second-portal-stage-1/common';
import { dbPool } from '../db/pool';
import { assertValidUuid, HttpError } from '../routes/httpErrors';

const TABLE = 'internal_back_office_operations.portal_configurations';

export async function listPortalConfigurations(): Promise<PortalConfiguration[]> {
  const res = await dbPool.query(`SELECT id FROM ${TABLE} ORDER BY id ASC LIMIT 100`);
  return res.rows as PortalConfiguration[];
}

export async function getPortalConfigurationById(id: string): Promise<PortalConfiguration> {
  assertValidUuid(id);
  const res = await dbPool.query(`SELECT id FROM ${TABLE} WHERE id = $1`, [id]);
  const row = res.rows[0] as PortalConfiguration | undefined;
  if (!row) throw new HttpError(404, 'NOT_FOUND', 'Portal configuration not found');
  return row;
}

export async function createPortalConfiguration(rawBody: unknown): Promise<PortalConfiguration> {
  const input = CreatePortalConfigurationSchema.parse(rawBody ?? {});
  const id = input.id ?? crypto.randomUUID();
  const res = await dbPool.query(`INSERT INTO ${TABLE} (id) VALUES ($1) RETURNING id`, [id]);
  return res.rows[0] as PortalConfiguration;
}

export async function updatePortalConfiguration(
  id: string,
  rawBody: unknown,
): Promise<PortalConfiguration> {
  await getPortalConfigurationById(id);
  const patch = UpdatePortalConfigurationSchema.parse(rawBody ?? {});
  const targetId = patch.id ?? id;
  const res = await dbPool.query(`UPDATE ${TABLE} SET id = $2 WHERE id = $1 RETURNING id`, [
    id,
    targetId,
  ]);
  return res.rows[0] as PortalConfiguration;
}

export async function deletePortalConfiguration(id: string): Promise<void> {
  await getPortalConfigurationById(id);
  await dbPool.query(`DELETE FROM ${TABLE} WHERE id = $1`, [id]);
}
