import {
  CustomerProfileSchema,
  IdentityDocumentSchema,
  LinkedAccountSchema,
  PremiseSchema,
} from '@second-portal-stage-1/common';
import { runMigrations } from '../migrate';
import {
  assertForeignKeyConstraint,
  assertNotNullColumn,
  createMockMigrationClient,
  readMigrationSql,
} from '../ddlTestHelper';

const VALID_CUSTOMER_PROFILE = {
  id: 'a4d3f521-4f93-4702-86ec-35071f008801',
  email: 'ahmed.almansoori@adnocdistribution.ae',
  username: 'ahmed_almansoori',
  full_name: 'Ahmed Sultan Al-Mansoori',
  created_at: '2024-01-01T00:00:00.000Z',
  updated_at: '2024-01-15T08:35:10Z',
  nationality: 'United Arab Emirates',
  locked_until: null,
  mobile_number: '+971501234567',
  password_hash: '$2b$12$e8Y6bFv6X.3E6yZkH8Iqfe4w5H1N9xZ/mSgYVz9JqG.kRlt2V0m5S',
  uae_pass_uuid: 'f81d4fae-7dec-11d0-a765-00a0c91e6bf6',
  account_status: 'live' as const,
  create_password: 'Password#2024!A',
  is_otp_verified: true,
  landline_number: '+97126123456',
  is_terms_accepted: true,
  emirates_id_number: '784-1985-1234567-1',
  role_classification: 'owner' as const,
  failed_login_attempts: 0,
  registration_password: 'Password#2024!A',
};

const VALID_PREMISE = {
  id: '7b0a8812-a1f4-42b5-829d-48a581309f01',
  account_number: 'ACC-78901234-01',
  area: 'Al Reem Island',
  building_name_and_number: 'Sky Tower, Building 14',
  customer_profile_id: VALID_CUSTOMER_PROFILE.id,
  desired_move_in_date: '2024-01-01',
  document_preview_url: 'https://blob.adnoc.ae/tawtheeq/preview/sky-tower-apt1204-tawtheeq.pdf',
  emirate: 'Abu Dhabi',
  flat_or_villa_number: 'Apartment 1204',
  floor_number: '12',
  is_contract_agreed: true,
  is_energized: true,
  is_tawtheeq_verified: true,
  lease_contract_document_url:
    'https://blob.adnoc.ae/tawtheeq/contracts/sky-tower-apt1204-tawtheeq.pdf',
  meter_serial_number: 'CG-MTR-8823101',
  premise_address: 'Sky Tower, Floor 12, Apt 1204, Al Reem Island, Sector E48, Abu Dhabi',
  sector: 'Sector E48',
  street_name_and_number: 'Al Reem Street 4',
  uploaded_file_name: 'sky_tower_1204_tawtheeq.pdf',
};

const VALID_IDENTITY_DOC = {
  id: '3c1f2e3a-5b4d-4c8e-9a1b-111111111101',
  customer_profile_id: VALID_CUSTOMER_PROFILE.id,
  document_type: 'emirates_id' as const,
  file_format: 'pdf',
  file_name: 'emirates_id_front.pdf',
  file_size_bytes: 204800,
  file_url: 'https://blob.adnoc.ae/kyc/emirates_id_front.pdf',
  uploaded_at: '2024-01-01T00:05:00.000Z',
  verification_status: 'verified' as const,
};

const VALID_LINKED_ACCOUNT = {
  id: '4d2a3f4b-6c5e-4d9f-ab2c-222222222201',
  billing_cycle_selector: '2024-01',
  customer_profile_id: VALID_CUSTOMER_PROFILE.id,
  gas_account_id: 'GAS-10004567',
  is_primary: true,
  linked_at: '2024-01-02T10:00:00.000Z',
  linking_status: 'active' as const,
  premise_id: VALID_PREMISE.id,
};

describe('SECP-9 CustomerProfile Schema (4 tables)', () => {
  it('[SCN_SCHEMA_VALID_SEED] Seed customer_profiles executes migration and validates seed insert', async () => {
    const sql = readMigrationSql('customer-profiles.sql');
    const { client } = createMockMigrationClient();
    const res = await runMigrations(client);

    expect(res.errors).toBe(0);
    expect(res.applied).toContain('customer-profiles.sql');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS customer_identity.customer_profiles');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS customer_identity.identity_documents');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS gas_service_lifecycle.premises');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS customer_identity.linked_accounts');
    expect(() =>
      assertNotNullColumn(sql, 'customer_identity.customer_profiles', 'account_status', VALID_CUSTOMER_PROFILE),
    ).not.toThrow();
  });

  it('[SCN_SCHEMA_NOT_NULL] Enforces NOT NULL customer_profiles.account_status with SQLSTATE 23502', () => {
    const sql = readMigrationSql('customer-profiles.sql');
    const invalidRow = { ...VALID_CUSTOMER_PROFILE, account_status: null };

    expect(() =>
      assertNotNullColumn(sql, 'customer_identity.customer_profiles', 'account_status', invalidRow),
    ).toThrow(expect.objectContaining({ code: '23502' }));
  });

  it('[SCN_SCHEMA_FK_1] Enforces FK identity_documents.customer_profile_id (23503 & ON DELETE CASCADE)', () => {
    const sql = readMigrationSql('customer-profiles.sql');
    const parents = new Set([VALID_CUSTOMER_PROFILE.id]);

    expect(() =>
      assertForeignKeyConstraint(
        sql,
        'customer_identity.identity_documents',
        'customer_profile_id',
        'customer_identity.customer_profiles(id)',
        'CASCADE',
        parents,
        '00000000-0000-0000-0000-000000000000',
      ),
    ).toThrow(expect.objectContaining({ code: '23503' }));
  });

  it('[SCN_SCHEMA_FK_2] Enforces FK linked_accounts.customer_profile_id (23503 & ON DELETE CASCADE)', () => {
    const sql = readMigrationSql('customer-profiles.sql');
    const parents = new Set([VALID_CUSTOMER_PROFILE.id]);

    expect(() =>
      assertForeignKeyConstraint(
        sql,
        'customer_identity.linked_accounts',
        'customer_profile_id',
        'customer_identity.customer_profiles(id)',
        'CASCADE',
        parents,
        '00000000-0000-0000-0000-000000000000',
      ),
    ).toThrow(expect.objectContaining({ code: '23503' }));
  });

  it('[SCN_SCHEMA_FK_3] Enforces FK linked_accounts.premise_id (23503 & ON DELETE CASCADE)', () => {
    const sql = readMigrationSql('customer-profiles.sql');
    const premises = new Set([VALID_PREMISE.id]);

    expect(() =>
      assertForeignKeyConstraint(
        sql,
        'customer_identity.linked_accounts',
        'premise_id',
        'gas_service_lifecycle.premises(id)',
        'CASCADE',
        premises,
        '00000000-0000-0000-0000-000000000000',
      ),
    ).toThrow(expect.objectContaining({ code: '23503' }));
  });

  it('[SCN_SCHEMA_FK_4] Enforces FK premises.customer_profile_id (23503 & ON DELETE RESTRICT)', () => {
    const sql = readMigrationSql('customer-profiles.sql');
    const parents = new Set([VALID_CUSTOMER_PROFILE.id]);

    expect(() =>
      assertForeignKeyConstraint(
        sql,
        'gas_service_lifecycle.premises',
        'customer_profile_id',
        'customer_identity.customer_profiles(id)',
        'RESTRICT',
        parents,
        '00000000-0000-0000-0000-000000000000',
      ),
    ).toThrow(expect.objectContaining({ code: '23503' }));
  });

  it('[SCN_SCHEMA_ZOD_CONTRACT] Validates Zod schemas for CustomerProfile, IdentityDocument, Premise & LinkedAccount', () => {
    expect(CustomerProfileSchema.parse(VALID_CUSTOMER_PROFILE)).toEqual(VALID_CUSTOMER_PROFILE);
    expect(IdentityDocumentSchema.parse(VALID_IDENTITY_DOC)).toEqual(VALID_IDENTITY_DOC);
    expect(PremiseSchema.parse(VALID_PREMISE)).toEqual(VALID_PREMISE);
    expect(LinkedAccountSchema.parse(VALID_LINKED_ACCOUNT)).toEqual(VALID_LINKED_ACCOUNT);
    expect(() =>
      CustomerProfileSchema.parse({ ...VALID_CUSTOMER_PROFILE, account_status: 'invalid' }),
    ).toThrow();
  });
});
