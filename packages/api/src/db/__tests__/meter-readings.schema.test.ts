import { MeterReadingSchema } from '@second-portal-stage-1/common';
import { runMigrations } from '../migrate';
import {
  assertForeignKeyConstraint,
  assertNotNullColumn,
  createMockMigrationClient,
  readMigrationSql,
} from '../ddlTestHelper';

const VALID_METER_READING = {
  id: 'e111a1b2-1001-4401-8b01-aa1000000001',
  photo_url: 'https://example.invalid/meter_readings/1',
  premise_id: '7b0a8812-a1f4-42b5-829d-48a581309f01',
  reading_value: 1120.5,
  reading_source: 'ACTUAL_TECHNICIAN' as const,
  reading_timestamp: '2024-01-31T09:00:00Z',
  exif_capture_timestamp: '2026-11-26T12:00:00.000Z',
};

describe('SECP-13 MeterReading Schema (1 table)', () => {
  it('[SCN_SCHEMA_VALID_SEED] Seed meter_readings executes migration cleanly', async () => {
    const sql = readMigrationSql('meter-readings.sql');
    const { client } = createMockMigrationClient();
    const res = await runMigrations(client);

    expect(res.errors).toBe(0);
    expect(res.applied).toContain('meter-readings.sql');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS billing.meter_readings');
    expect(() =>
      assertNotNullColumn(sql, 'billing.meter_readings', 'premise_id', VALID_METER_READING),
    ).not.toThrow();
  });

  it('[SCN_SCHEMA_NOT_NULL] Enforces NOT NULL meter_readings.premise_id with SQLSTATE 23502', () => {
    const sql = readMigrationSql('meter-readings.sql');
    const invalidRow = { ...VALID_METER_READING, premise_id: null };

    expect(() =>
      assertNotNullColumn(sql, 'billing.meter_readings', 'premise_id', invalidRow),
    ).toThrow(expect.objectContaining({ code: '23502' }));
  });

  it('[SCN_SCHEMA_FK_1] Enforces FK meter_readings.premise_id (23503 & ON DELETE RESTRICT)', () => {
    const sql = readMigrationSql('meter-readings.sql');
    const premises = new Set([VALID_METER_READING.premise_id]);

    expect(() =>
      assertForeignKeyConstraint(
        sql,
        'billing.meter_readings',
        'premise_id',
        'gas_service_lifecycle.premises(id)',
        'RESTRICT',
        premises,
        '00000000-0000-0000-0000-000000000000',
      ),
    ).toThrow(expect.objectContaining({ code: '23503' }));
  });

  it('[SCN_SCHEMA_ZOD_CONTRACT] Validates Zod schema for MeterReading', () => {
    expect(MeterReadingSchema.parse(VALID_METER_READING)).toEqual(VALID_METER_READING);
    expect(() =>
      MeterReadingSchema.parse({ ...VALID_METER_READING, reading_source: 'MANUAL_OVERRIDE' }),
    ).toThrow();
  });
});
