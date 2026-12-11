CREATE SCHEMA IF NOT EXISTS gas_service_lifecycle;

CREATE TABLE IF NOT EXISTS gas_service_lifecycle.appointment_slots (
  id UUID PRIMARY KEY,
  appointment_date DATE NOT NULL,
  booking_status TEXT NOT NULL CHECK (booking_status IN ('offered', 'confirmed', 'reschedule_requested', 'declined', 'completed')),
  client_type TEXT NOT NULL CHECK (client_type IN ('Individual', 'Corporate')),
  crm_booking_reference VARCHAR(100),
  disconnection_request_id UUID NOT NULL REFERENCES gas_service_lifecycle.disconnection_requests(id) ON DELETE RESTRICT,
  time_window TEXT NOT NULL CHECK (time_window IN ('morning', 'evening'))
);

CREATE INDEX IF NOT EXISTS idx_appointment_slots_disconnection_request_id
  ON gas_service_lifecycle.appointment_slots (disconnection_request_id);
