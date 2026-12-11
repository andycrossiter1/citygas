CREATE SCHEMA IF NOT EXISTS customer_support;

CREATE TABLE IF NOT EXISTS customer_support.support_tickets (
  id UUID PRIMARY KEY,
  attachment_url VARCHAR(500),
  category TEXT NOT NULL CHECK (category IN ('Billing Issue', 'Gas Supply Problem', 'Payment Inquiry', 'General Service Request')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  crm_case_reference VARCHAR(50),
  crm_sync_status TEXT NOT NULL CHECK (crm_sync_status IN ('pending', 'synchronized', 'failed')),
  message TEXT NOT NULL,
  premise_id UUID REFERENCES gas_service_lifecycle.premises(id) ON DELETE SET NULL,
  priority TEXT NOT NULL CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  rating INTEGER,
  request_details VARCHAR(255) NOT NULL,
  resolved_at TIMESTAMP WITH TIME ZONE,
  service_journey TEXT CHECK (service_journey IN ('move_in', 'move_out', 'payment', 'support')),
  status TEXT NOT NULL CHECK (status IN ('open', 'in_progress', 'pending_customer_action', 'resolved', 'closed')),
  ticket_number VARCHAR(32) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
  what_is_your_feedback_about TEXT NOT NULL CHECK (what_is_your_feedback_about IN ('Suggestion', 'Complain', 'Praise', 'Other'))
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_premise_id
  ON customer_support.support_tickets (premise_id);
