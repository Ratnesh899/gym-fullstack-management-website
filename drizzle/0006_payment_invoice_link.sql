ALTER TABLE invoices ADD COLUMN payment_id UUID REFERENCES payments(id) ON DELETE SET NULL;
ALTER TABLE payments ADD CONSTRAINT uq_payments_upi_transaction UNIQUE (upi_transaction_id);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
