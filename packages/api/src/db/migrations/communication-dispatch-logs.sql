CREATE SCHEMA IF NOT EXISTS internal_back_office_operations;

CREATE TABLE IF NOT EXISTS internal_back_office_operations.communication_dispatch_logs (
  id UUID PRIMARY KEY,
  channel TEXT NOT NULL CHECK (channel IN ('SMS', 'EMAIL')),
  correlation_id VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  customer_profile_id UUID REFERENCES customer_identity.customer_profiles(id) ON DELETE SET NULL,
  dispatched_at TIMESTAMP WITH TIME ZONE,
  dispatch_status TEXT NOT NULL CHECK (dispatch_status IN ('PENDING', 'DISPATCHED', 'DELIVERED', 'FAILED')),
  error_message TEXT,
  external_reference_id VARCHAR(100),
  recipient_destination VARCHAR(255) NOT NULL,
  trace_id VARCHAR(100)
);

CREATE INDEX IF NOT EXISTS idx_communication_dispatch_logs_customer_profile_id
  ON internal_back_office_operations.communication_dispatch_logs (customer_profile_id);
