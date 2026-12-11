CREATE SCHEMA IF NOT EXISTS customer_identity;

CREATE SCHEMA IF NOT EXISTS gas_service_lifecycle;

CREATE TABLE IF NOT EXISTS customer_identity.customer_profiles (
  id UUID PRIMARY KEY,
  account_status TEXT NOT NULL CHECK (account_status IN ('pending', 'live', 'closed', 'suspended')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  create_password VARCHAR(255) NOT NULL,
  email VARCHAR(254) NOT NULL,
  emirates_id_number VARCHAR(18) NOT NULL,
  failed_login_attempts INTEGER NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  is_otp_verified BOOLEAN NOT NULL,
  is_terms_accepted BOOLEAN NOT NULL,
  landline_number VARCHAR(20),
  locked_until TIMESTAMP WITH TIME ZONE,
  mobile_number VARCHAR(20) NOT NULL,
  nationality VARCHAR(100),
  password_hash VARCHAR(255),
  registration_password VARCHAR(255) NOT NULL,
  role_classification TEXT NOT NULL CHECK (role_classification IN ('owner', 'landlord', 'tenant', 'owner_landlord', 'landlord_tenant', 'owner_tenant', 'all')),
  uae_pass_uuid VARCHAR(100),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
  username VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS customer_identity.identity_documents (
  id UUID PRIMARY KEY,
  customer_profile_id UUID NOT NULL REFERENCES customer_identity.customer_profiles(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('emirates_id', 'residency_visa', 'trade_license', 'tenancy_lease')),
  file_format VARCHAR(20) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_size_bytes INTEGER NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('pending', 'verified', 'rejected'))
);

CREATE TABLE IF NOT EXISTS gas_service_lifecycle.premises (
  id UUID PRIMARY KEY,
  account_number VARCHAR(50),
  area VARCHAR(100) NOT NULL,
  building_name_and_number VARCHAR(255) NOT NULL,
  customer_profile_id UUID NOT NULL REFERENCES customer_identity.customer_profiles(id) ON DELETE RESTRICT,
  desired_move_in_date DATE,
  document_preview_url VARCHAR(1000),
  emirate VARCHAR(100) NOT NULL,
  flat_or_villa_number VARCHAR(50) NOT NULL,
  floor_number VARCHAR(50) NOT NULL,
  is_contract_agreed BOOLEAN NOT NULL,
  is_energized BOOLEAN NOT NULL,
  is_tawtheeq_verified BOOLEAN NOT NULL,
  lease_contract_document_url VARCHAR(1000) NOT NULL,
  meter_serial_number VARCHAR(50),
  premise_address VARCHAR(500) NOT NULL,
  sector VARCHAR(100),
  street_name_and_number VARCHAR(255) NOT NULL,
  uploaded_file_name VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS customer_identity.linked_accounts (
  id UUID PRIMARY KEY,
  billing_cycle_selector VARCHAR(255) NOT NULL,
  customer_profile_id UUID NOT NULL REFERENCES customer_identity.customer_profiles(id) ON DELETE CASCADE,
  gas_account_id VARCHAR(20) NOT NULL,
  is_primary BOOLEAN NOT NULL,
  linked_at TIMESTAMP WITH TIME ZONE NOT NULL,
  linking_status TEXT NOT NULL CHECK (linking_status IN ('active', 'pending_verification', 'unlinked')),
  premise_id UUID REFERENCES gas_service_lifecycle.premises(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_identity_documents_customer_profile_id ON customer_identity.identity_documents (customer_profile_id);

CREATE INDEX IF NOT EXISTS idx_premises_customer_profile_id ON gas_service_lifecycle.premises (customer_profile_id);

CREATE INDEX IF NOT EXISTS idx_linked_accounts_customer_profile_id ON customer_identity.linked_accounts (customer_profile_id);

CREATE INDEX IF NOT EXISTS idx_linked_accounts_premise_id ON customer_identity.linked_accounts (premise_id);
