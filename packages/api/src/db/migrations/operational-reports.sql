CREATE SCHEMA IF NOT EXISTS internal_back_office_operations;

CREATE TABLE IF NOT EXISTS internal_back_office_operations.operational_reports (
  id UUID PRIMARY KEY,
  artifact_url VARCHAR(1000),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  executed_at TIMESTAMP WITH TIME ZONE,
  export_format TEXT NOT NULL CHECK (export_format IN ('EXCEL', 'CSV', 'PDF')),
  export_status TEXT NOT NULL CHECK (export_status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
  export_type TEXT NOT NULL CHECK (export_type IN ('CUSTOMER_REGISTRATION', 'PAYMENT_RECONCILIATION', 'USER_FEEDBACK')),
  filter_end_at TIMESTAMP WITH TIME ZONE,
  filter_start_at TIMESTAMP WITH TIME ZONE,
  requested_by_actor_id UUID NOT NULL
);
