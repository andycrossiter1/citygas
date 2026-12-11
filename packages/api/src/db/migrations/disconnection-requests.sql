CREATE SCHEMA IF NOT EXISTS gas_service_lifecycle;

CREATE TABLE IF NOT EXISTS gas_service_lifecycle.disconnection_requests (
  id UUID PRIMARY KEY,
  disconnection_status TEXT NOT NULL CHECK (disconnection_status IN ('pending_final_read', 'scheduled', 'completed', 'cancelled')),
  final_meter_reading NUMERIC(18, 4),
  premise_id UUID NOT NULL REFERENCES gas_service_lifecycle.premises(id) ON DELETE RESTRICT,
  refund_iban VARCHAR(34) NOT NULL,
  scheduled_disconnection_date DATE NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_disconnection_requests_premise_id
  ON gas_service_lifecycle.disconnection_requests (premise_id);
