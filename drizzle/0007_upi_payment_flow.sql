ALTER TABLE payments ADD COLUMN IF NOT EXISTS payer_name VARCHAR(100);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS payer_upi_id VARCHAR(255);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMP;

CREATE TABLE IF NOT EXISTS payment_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  action VARCHAR(50) NOT NULL,
  old_status VARCHAR(20),
  new_status VARCHAR(20),
  performed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  message TEXT,
  created_at TIMESTAMP DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_payment_audit_logs_payment ON payment_audit_logs(payment_id);
CREATE INDEX IF NOT EXISTS idx_payments_submitted_at ON payments(submitted_at);
