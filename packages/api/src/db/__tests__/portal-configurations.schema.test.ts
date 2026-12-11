import { PortalConfigurationSchema } from '@second-portal-stage-1/common';
import { runMigrations } from '../migrate';
import {
  createMockMigrationClient,
  extractTableBlock,
  getColumnDefLine,
  readMigrationSql,
} from '../ddlTestHelper';

const VALID_PORTAL_CONFIG = {
  id: '11111111-2222-3333-4444-555555555551',
};

describe('SECP-19 PortalConfiguration Schema (1 table)', () => {
  it('[SCN_SCHEMA_VALID_SEED] Seed portal_configurations executes migration cleanly', async () => {
    const sql = readMigrationSql('portal-configurations.sql');
    const { client } = createMockMigrationClient();
    const res = await runMigrations(client);

    expect(res.errors).toBe(0);
    expect(res.applied).toContain('portal-configurations.sql');
    const tableBlock = extractTableBlock(sql, 'internal_back_office_operations.portal_configurations');
    expect(getColumnDefLine(tableBlock, 'id').toUpperCase()).toContain('UUID PRIMARY KEY');
  });

  it('[SCN_SCHEMA_ZOD_CONTRACT] Validates Zod schema for PortalConfiguration', () => {
    expect(PortalConfigurationSchema.parse(VALID_PORTAL_CONFIG)).toEqual(VALID_PORTAL_CONFIG);
    expect(() => PortalConfigurationSchema.parse({ id: 'not-a-uuid' })).toThrow();
  });
});
