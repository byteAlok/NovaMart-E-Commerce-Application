-- =============================================================================
-- Payment Service PostgreSQL Initialization Script
-- Database: ecommerce_payment_db
--
-- Requirements:
-- - PostgreSQL Server running on localhost:5432.
-- - PostgreSQL CLI (psql) installed and available in PATH.
--
-- Commands:
-- 1. Create Database:
-- psql -h localhost -p 5432 -U postgres -d postgres -c "CREATE DATABASE ecommerce_payment_db;"
--
-- 2. Execute Initialization Script:
-- psql -h localhost -p 5432 -U postgres -d ecommerce_payment_db -f "Database/SQL/postgresql.sql"
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL,
    user_id UUID NOT NULL,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    payment_method VARCHAR(30) NOT NULL CHECK (payment_method IN ('card', 'upi', 'netbanking', 'cod')),
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'succeeded', 'failed')),
    gateway_reference VARCHAR(100) NOT NULL,
    failure_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    transaction_type VARCHAR(20) NOT NULL DEFAULT 'charge',
    amount NUMERIC(12, 2) NOT NULL,
    status VARCHAR(20) NOT NULL,
    gateway_transaction_id VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments (order_id);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments (user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_payment_id ON transactions (payment_id);

CREATE OR REPLACE FUNCTION set_payments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_payments_updated_at ON payments;
CREATE TRIGGER trg_payments_updated_at
BEFORE UPDATE ON payments
FOR EACH ROW
EXECUTE FUNCTION set_payments_updated_at();

-- =============================================================================
-- Seed Dummy Data
-- =============================================================================
INSERT INTO payments (
    id, order_id, user_id, amount, currency, payment_method, status, gateway_reference, failure_reason
)
VALUES (
    'bb0e8400-e29b-41d4-a716-446655440077',
    'aa0e8400-e29b-41d4-a716-446655440099',
    '550e8400-e29b-41d4-a716-446655440001',
    140.39,
    'USD',
    'card',
    'succeeded',
    'MOCK-PAY-900001',
    NULL
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO transactions (
    id, payment_id, transaction_type, amount, status, gateway_transaction_id
)
VALUES (
    'bc0e8400-e29b-41d4-a716-446655440077',
    'bb0e8400-e29b-41d4-a716-446655440077',
    'charge',
    140.39,
    'succeeded',
    'MOCK-TXN-900001'
)
ON CONFLICT (id) DO NOTHING;
