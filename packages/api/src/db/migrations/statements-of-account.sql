CREATE SCHEMA IF NOT EXISTS billing;

CREATE TABLE IF NOT EXISTS billing.statements_of_account (
  id UUID PRIMARY KEY,
  billing_period_end DATE NOT NULL,
  consumption_amount NUMERIC(18, 4) NOT NULL,
  disconnection_fee NUMERIC(18, 4) NOT NULL,
  final_balance NUMERIC(18, 4) NOT NULL,
  meter_reading_id UUID NOT NULL REFERENCES billing.meter_readings(id) ON DELETE RESTRICT,
  reading_source TEXT NOT NULL CHECK (reading_source IN ('ESTIMATED', 'ACTUAL')),
  refund_iban VARCHAR(34),
  security_deposit_offset NUMERIC(18, 4) NOT NULL,
  statement_status TEXT NOT NULL CHECK (statement_status IN ('DRAFT', 'FINALIZED', 'PAID', 'REFUND_PENDING', 'LOCKED_FOR_PAYMENT')),
  unpaid_balance NUMERIC(18, 4) NOT NULL,
  variance_adjustment_amount NUMERIC(18, 4) NOT NULL,
  vat_amount NUMERIC(18, 4) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_statements_of_account_meter_reading_id
  ON billing.statements_of_account (meter_reading_id);
