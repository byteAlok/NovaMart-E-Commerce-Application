-- =============================================================================
-- Order History Service PostgreSQL Initialization Script
-- Database: ecommerce_order_history_db
--
-- Requirements:
-- - PostgreSQL Server running on localhost:5432.
-- - PostgreSQL CLI (psql) installed and available in PATH.
--
-- Commands:
-- 1. Create Database:
-- psql -h localhost -p 5432 -U postgres -d postgres -c "CREATE DATABASE ecommerce_order_history_db;"
--
-- 2. Execute Initialization Script:
-- psql -h localhost -p 5432 -U postgres -d ecommerce_order_history_db -f "Database/SQL/postgresql.sql"
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS order_summary (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL UNIQUE,
    order_number VARCHAR(40),
    user_id UUID NOT NULL,
    user_email VARCHAR(255),
    seller_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    items_snapshot JSONB NOT NULL DEFAULT '[]'::jsonb,
    shipping_address JSONB,
    subtotal NUMERIC(12, 2),
    tax_amount NUMERIC(12, 2),
    shipping_fee NUMERIC(12, 2),
    total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    order_status VARCHAR(30) NOT NULL DEFAULT 'pending_payment',
    payment_status VARCHAR(30) NOT NULL DEFAULT 'pending',
    payment_method VARCHAR(30),
    payment_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE order_summary ADD COLUMN IF NOT EXISTS shipping_address JSONB;
ALTER TABLE order_summary ADD COLUMN IF NOT EXISTS subtotal NUMERIC(12, 2);
ALTER TABLE order_summary ADD COLUMN IF NOT EXISTS tax_amount NUMERIC(12, 2);
ALTER TABLE order_summary ADD COLUMN IF NOT EXISTS shipping_fee NUMERIC(12, 2);
ALTER TABLE order_summary ADD COLUMN IF NOT EXISTS payment_method VARCHAR(30);

CREATE INDEX IF NOT EXISTS idx_order_summary_user_id ON order_summary (user_id);
CREATE INDEX IF NOT EXISTS idx_order_summary_seller_ids ON order_summary USING GIN (seller_ids);

CREATE OR REPLACE FUNCTION set_order_summary_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_order_summary_updated_at ON order_summary;
CREATE TRIGGER trg_order_summary_updated_at
BEFORE UPDATE ON order_summary
FOR EACH ROW
EXECUTE FUNCTION set_order_summary_updated_at();

-- =============================================================================
-- Seed Dummy Data
-- =============================================================================
INSERT INTO order_summary (
    id, order_id, order_number, user_id, user_email, seller_ids, items_snapshot,
    total_amount, currency, order_status, payment_status, payment_id
)
VALUES (
    'dd0e8400-e29b-41d4-a716-446655440099',
    'aa0e8400-e29b-41d4-a716-446655440099',
    'ORD-20261201-100001',
    '550e8400-e29b-41d4-a716-446655440001',
    'buyer@example.com',
    '["660e8400-e29b-41d4-a716-446655440002"]'::jsonb,
    '[{"productId":"770e8400-e29b-41d4-a716-446655440010","sellerId":"660e8400-e29b-41d4-a716-446655440002","productTitle":"Mechanical Wireless Keyboard","unitPrice":129.99,"quantity":1,"lineTotal":129.99}]'::jsonb,
    140.39,
    'USD',
    'confirmed',
    'paid',
    'bb0e8400-e29b-41d4-a716-446655440077'
)
ON CONFLICT (order_id) DO NOTHING;
