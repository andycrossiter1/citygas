CREATE SCHEMA IF NOT EXISTS payment_settlement;

CREATE TABLE IF NOT EXISTS payment_settlement.payment_settlements (
  id UUID PRIMARY KEY,
  amount NUMERIC(18, 4) NOT NULL,
  bank_branch_name VARCHAR(255),
  bank_name VARCHAR(255),
  bank_swift_code VARCHAR(255),
  ccnb_posted_at TIMESTAMP WITH TIME ZONE,
  ccnb_posting_status TEXT NOT NULL CHECK (ccnb_posting_status IN ('PENDING', 'POSTED', 'FAILED')),
  currency VARCHAR(3) NOT NULL,
  gateway_error_code VARCHAR(50),
  gateway_order_id VARCHAR(100),
  gateway_settlement_token VARCHAR(255),
  is_3ds_verified BOOLEAN NOT NULL,
  payer_email VARCHAR(255),
  payer_phone VARCHAR(20),
  payment_channel TEXT NOT NULL CHECK (payment_channel IN ('QUICK_PAY', 'AUTHENTICATED_PORTAL', 'AUTO_DEBIT', 'BANK_TRANSFER')),
  payment_date TIMESTAMP WITH TIME ZONE NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('CARD', 'APPLE_PAY', 'SAMSUNG_PAY')),
  payment_type TEXT NOT NULL CHECK (payment_type IN ('FULL_BILL', 'PARTIAL_PAYMENT', 'SECURITY_DEPOSIT', 'MOVE_OUT_SETTLEMENT')),
  receipt_number VARCHAR(100),
  receipt_url VARCHAR(500),
  statement_of_account_id UUID REFERENCES billing.statements_of_account(id) ON DELETE SET NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING', 'SETTLED', 'FAILED')),
  transaction_reference VARCHAR(100) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_payment_settlements_statement_of_account_id
  ON payment_settlement.payment_settlements (statement_of_account_id);
