import { z } from 'zod';

export const AccountStatusSchema = z.enum(['pending', 'live', 'closed', 'suspended']);
export type AccountStatus = z.infer<typeof AccountStatusSchema>;

export const RoleClassificationSchema = z.enum([
  'owner',
  'landlord',
  'tenant',
  'owner_landlord',
  'landlord_tenant',
  'owner_tenant',
  'all',
]);
export type RoleClassification = z.infer<typeof RoleClassificationSchema>;

export const IdentityDocumentTypeSchema = z.enum([
  'emirates_id',
  'residency_visa',
  'trade_license',
  'tenancy_lease',
]);
export type IdentityDocumentType = z.infer<typeof IdentityDocumentTypeSchema>;

export const DocumentVerificationStatusSchema = z.enum(['pending', 'verified', 'rejected']);
export type DocumentVerificationStatus = z.infer<typeof DocumentVerificationStatusSchema>;

export const AccountLinkingStatusSchema = z.enum([
  'active',
  'pending_verification',
  'unlinked',
]);
export type AccountLinkingStatus = z.infer<typeof AccountLinkingStatusSchema>;

export const CustomerProfileSchema = z.object({
  id: z.string().uuid(),
  account_status: AccountStatusSchema,
  created_at: z.string().datetime({ offset: true }),
  create_password: z.string().min(1).max(255),
  email: z.string().email().max(254),
  emirates_id_number: z.string().min(1).max(18),
  failed_login_attempts: z.number().int().min(0),
  full_name: z.string().min(1).max(150),
  is_otp_verified: z.boolean(),
  is_terms_accepted: z.boolean(),
  landline_number: z.string().max(20).nullable(),
  locked_until: z.string().datetime({ offset: true }).nullable(),
  mobile_number: z.string().min(1).max(20),
  nationality: z.string().max(100).nullable(),
  password_hash: z.string().max(255).nullable(),
  registration_password: z.string().min(1).max(255),
  role_classification: RoleClassificationSchema,
  uae_pass_uuid: z.string().max(100).nullable(),
  updated_at: z.string().datetime({ offset: true }),
  username: z.string().min(1).max(50),
});
export type CustomerProfile = z.infer<typeof CustomerProfileSchema>;

export const CreateCustomerProfileSchema = CustomerProfileSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});
export type CreateCustomerProfileInput = z.infer<typeof CreateCustomerProfileSchema>;

export const UpdateCustomerProfileSchema = CreateCustomerProfileSchema.partial();
export type UpdateCustomerProfileInput = z.infer<typeof UpdateCustomerProfileSchema>;

export const IdentityDocumentSchema = z.object({
  id: z.string().uuid(),
  customer_profile_id: z.string().uuid(),
  document_type: IdentityDocumentTypeSchema,
  file_format: z.string().min(1).max(20),
  file_name: z.string().min(1).max(255),
  file_size_bytes: z.number().int().min(0),
  file_url: z.string().min(1).max(500),
  uploaded_at: z.string().datetime({ offset: true }),
  verification_status: DocumentVerificationStatusSchema,
});
export type IdentityDocument = z.infer<typeof IdentityDocumentSchema>;

export const PremiseSchema = z.object({
  id: z.string().uuid(),
  account_number: z.string().max(50).nullable(),
  area: z.string().min(1).max(100),
  building_name_and_number: z.string().min(1).max(255),
  customer_profile_id: z.string().uuid(),
  desired_move_in_date: z.string().max(32).nullable(),
  document_preview_url: z.string().max(1000).nullable(),
  emirate: z.string().min(1).max(100),
  flat_or_villa_number: z.string().min(1).max(50),
  floor_number: z.string().min(1).max(50),
  is_contract_agreed: z.boolean(),
  is_energized: z.boolean(),
  is_tawtheeq_verified: z.boolean(),
  lease_contract_document_url: z.string().min(1).max(1000),
  meter_serial_number: z.string().max(50).nullable(),
  premise_address: z.string().min(1).max(500),
  sector: z.string().max(100).nullable(),
  street_name_and_number: z.string().min(1).max(255),
  uploaded_file_name: z.string().min(1).max(255),
});
export type Premise = z.infer<typeof PremiseSchema>;

export const LinkedAccountSchema = z.object({
  id: z.string().uuid(),
  billing_cycle_selector: z.string().min(1).max(255),
  customer_profile_id: z.string().uuid(),
  gas_account_id: z.string().min(1).max(20),
  is_primary: z.boolean(),
  linked_at: z.string().datetime({ offset: true }),
  linking_status: AccountLinkingStatusSchema,
  premise_id: z.string().uuid().nullable(),
});
export type LinkedAccount = z.infer<typeof LinkedAccountSchema>;
