import { AppointmentSlotSchema } from '@second-portal-stage-1/common';
import { runMigrations } from '../migrate';
import {
  assertForeignKeyConstraint,
  assertNotNullColumn,
  createMockMigrationClient,
  readMigrationSql,
} from '../ddlTestHelper';

const VALID_APPOINTMENT_SLOT = {
  id: 'c2020000-0001-4000-8000-000000000001',
  client_type: 'Individual' as const,
  time_window: 'morning' as const,
  booking_status: 'completed' as const,
  appointment_date: '2024-04-10',
  crm_booking_reference: 'CRM-APT-2024-00101',
  disconnection_request_id: 'd333c3d4-3001-4401-ad01-cc3000000001',
};

describe('SECP-5 AppointmentSlot Schema (1 table)', () => {
  it('[SCN_SCHEMA_VALID_SEED] Seed appointment_slots executes migration cleanly', async () => {
    const sql = readMigrationSql('appointment-slots.sql');
    const { client } = createMockMigrationClient();
    const res = await runMigrations(client);

    expect(res.errors).toBe(0);
    expect(res.applied).toContain('appointment-slots.sql');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS gas_service_lifecycle.appointment_slots');
    expect(() =>
      assertNotNullColumn(
        sql,
        'gas_service_lifecycle.appointment_slots',
        'appointment_date',
        VALID_APPOINTMENT_SLOT,
      ),
    ).not.toThrow();
  });

  it('[SCN_SCHEMA_NOT_NULL] Enforces NOT NULL appointment_slots.appointment_date with SQLSTATE 23502', () => {
    const sql = readMigrationSql('appointment-slots.sql');
    const invalidRow = { ...VALID_APPOINTMENT_SLOT, appointment_date: null };

    expect(() =>
      assertNotNullColumn(
        sql,
        'gas_service_lifecycle.appointment_slots',
        'appointment_date',
        invalidRow,
      ),
    ).toThrow(expect.objectContaining({ code: '23502' }));
  });

  it('[SCN_SCHEMA_FK_1] Enforces FK appointment_slots.disconnection_request_id (23503 & ON DELETE RESTRICT)', () => {
    const sql = readMigrationSql('appointment-slots.sql');
    const requests = new Set([VALID_APPOINTMENT_SLOT.disconnection_request_id]);

    expect(() =>
      assertForeignKeyConstraint(
        sql,
        'gas_service_lifecycle.appointment_slots',
        'disconnection_request_id',
        'gas_service_lifecycle.disconnection_requests(id)',
        'RESTRICT',
        requests,
        '00000000-0000-0000-0000-000000000000',
      ),
    ).toThrow(expect.objectContaining({ code: '23503' }));
  });

  it('[SCN_SCHEMA_ZOD_CONTRACT] Validates Zod schema for AppointmentSlot', () => {
    expect(AppointmentSlotSchema.parse(VALID_APPOINTMENT_SLOT)).toEqual(VALID_APPOINTMENT_SLOT);
    expect(() =>
      AppointmentSlotSchema.parse({ ...VALID_APPOINTMENT_SLOT, time_window: 'midnight' }),
    ).toThrow();
    expect(() =>
      AppointmentSlotSchema.parse({ ...VALID_APPOINTMENT_SLOT, client_type: 'Government' }),
    ).toThrow();
  });
});
