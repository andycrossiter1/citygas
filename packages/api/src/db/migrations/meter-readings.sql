CREATE SCHEMA IF NOT EXISTS billing;

CREATE TABLE IF NOT EXISTS billing.meter_readings (
  id UUID PRIMARY KEY,
  exif_capture_timestamp TIMESTAMP WITH TIME ZONE,
  photo_url TEXT,
  premise_id UUID NOT NULL REFERENCES gas_service_lifecycle.premises(id) ON DELETE RESTRICT,
  reading_source TEXT NOT NULL CHECK (reading_source IN ('ESTIMATED', 'ACTUAL_CUSTOMER', 'ACTUAL_TECHNICIAN', 'SMART_METER')),
  reading_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
  reading_value NUMERIC(18, 4) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_meter_readings_premise_id
  ON billing.meter_readings (premise_id);
