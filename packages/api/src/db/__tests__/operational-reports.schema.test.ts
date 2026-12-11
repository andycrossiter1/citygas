import { OperationalReportSchema } from '@second-portal-stage-1/common';
import { runMigrations } from '../migrate';
import {
  assertNotNullColumn,
  createMockMigrationClient,
  readMigrationSql,
} from '../ddlTestHelper';

const VALID_OPERATIONAL_REPORT = {
  id: '018f3a2b-7c10-4e3a-9c71-2b83a9101111',
  created_at: '2024-01-16T02:00:00Z',
  executed_at: '2024-01-16T02:05:32Z',
  export_type: 'CUSTOMER_REGISTRATION' as const,
  artifact_url: 'https://blob.adnocdistribution.ae/reports/2024/01/cust_reg_20240115.xlsx',
  export_format: 'EXCEL' as const,
  export_status: 'COMPLETED' as const,
  filter_end_at: '2024-01-15T23:59:59Z',
  filter_start_at: '2024-01-01T00:00:00Z',
  requested_by_actor_id: '77a8e521-419b-4328-86d1-41e976da89b1',
};

describe('SECP-15 BackOfficeOperationalReport Schema (1 table)', () => {
  it('[SCN_SCHEMA_VALID_SEED] Seed operational_reports executes migration cleanly', async () => {
    const sql = readMigrationSql('operational-reports.sql');
    const { client } = createMockMigrationClient();
    const res = await runMigrations(client);

    expect(res.errors).toBe(0);
    expect(res.applied).toContain('operational-reports.sql');
    expect(sql).toContain(
      'CREATE TABLE IF NOT EXISTS internal_back_office_operations.operational_reports',
    );
    expect(() =>
      assertNotNullColumn(
        sql,
        'internal_back_office_operations.operational_reports',
        'created_at',
        VALID_OPERATIONAL_REPORT,
      ),
    ).not.toThrow();
  });

  it('[SCN_SCHEMA_NOT_NULL] Enforces NOT NULL operational_reports.created_at with SQLSTATE 23502', () => {
    const sql = readMigrationSql('operational-reports.sql');
    const invalidRow = { ...VALID_OPERATIONAL_REPORT, created_at: null };

    expect(() =>
      assertNotNullColumn(
        sql,
        'internal_back_office_operations.operational_reports',
        'created_at',
        invalidRow,
      ),
    ).toThrow(expect.objectContaining({ code: '23502' }));
  });

  it('[SCN_SCHEMA_ZOD_CONTRACT] Validates Zod schema for OperationalReport', () => {
    expect(OperationalReportSchema.parse(VALID_OPERATIONAL_REPORT)).toEqual(
      VALID_OPERATIONAL_REPORT,
    );
    expect(() =>
      OperationalReportSchema.parse({ ...VALID_OPERATIONAL_REPORT, export_format: 'DOCX' }),
    ).toThrow();
    expect(() =>
      OperationalReportSchema.parse({ ...VALID_OPERATIONAL_REPORT, export_type: 'UNKNOWN' }),
    ).toThrow();
  });
});
