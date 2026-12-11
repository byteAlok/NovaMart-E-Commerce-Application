-- =============================================================================
-- Checkout Service - PostgreSQL Initialization
-- Database: ecommerce_checkout_db
--
-- Run from Git Bash (project root):
-- psql -h localhost -p 5432 -U postgres -d postgres -f "Database/postgresql.sql"
-- =============================================================================


-- 1. Create Database
SELECT 'CREATE DATABASE ecommerce_checkout_db'
WHERE NOT EXISTS (
    SELECT FROM pg_database WHERE datname = 'ecommerce_checkout_db'
)\gexec

-- 2. Connect to the database
\c ecommerce_checkout_db;

-- 3. Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- =============================================================================
-- 4. Orders Table
-- =============================================================================

CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number VARCHAR(40) NOT NULL UNIQUE,
    user_id UUID NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'pending_payment'
        CHECK (status IN ('pending_payment', 'confirmed', 'payment_failed', 'cancelled')),
    payment_status VARCHAR(30) NOT NULL DEFAULT 'pending'
        CHECK (payment_status IN ('pending', 'paid', 'failed')),
    payment_id UUID,
    subtotal NUMERIC(12, 2) NOT NULL,
    tax_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    shipping_fee NUMERIC(12, 2) NOT NULL DEFAULT 0,
    total_amount NUMERIC(12, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    shipping_address JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =============================================================================
-- 5. Order Items Table
-- =============================================================================

CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL,
    seller_id UUID NOT NULL,
    product_title VARCHAR(180) NOT NULL,
    unit_price NUMERIC(12, 2) NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    line_total NUMERIC(12, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =============================================================================
-- 6. Indexes
-- =============================================================================

CREATE INDEX IF NOT EXISTS idx_orders_user_id
ON orders (user_id);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id
ON order_items (order_id);


-- =============================================================================
-- 7. Updated At Trigger
-- =============================================================================

CREATE OR REPLACE FUNCTION set_orders_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_orders_updated_at ON orders;

CREATE TRIGGER trg_orders_updated_at
BEFORE UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION set_orders_updated_at();


-- =============================================================================
-- 8. Seed Dummy Data
-- =============================================================================

INSERT INTO orders (
    id, order_number, user_id, user_email, status, payment_status, payment_id,
    subtotal, tax_amount, shipping_fee, total_amount, currency, shipping_address
)
VALUES (
    'aa0e8400-e29b-41d4-a716-446655440099',
    'ORD-20261201-100001',
    '550e8400-e29b-41d4-a716-446655440001',
    'buyer@example.com',
    'confirmed',
    'paid',
    'bb0e8400-e29b-41d4-a716-446655440077',
    129.99,
    10.40,
    0.00,
    140.39,
    'USD',
    '{"recipientName":"Alex Johnson","phone":"+1-555-0142","streetLine1":"742 Evergreen Terrace","city":"Austin","state":"TX","postalCode":"78701","country":"US"}'::jsonb
)
ON CONFLICT (order_number) DO NOTHING;

INSERT INTO order_items (
    id, order_id, product_id, seller_id, product_title, unit_price, quantity, line_total
)
VALUES (
    'ab0e8400-e29b-41d4-a716-446655440099',
    'aa0e8400-e29b-41d4-a716-446655440099',
    '770e8400-e29b-41d4-a716-446655440010',
    '660e8400-e29b-41d4-a716-446655440002',
    'Mechanical Wireless Keyboard',
    129.99,
    1,
    129.99
)
ON CONFLICT (id) DO NOTHING;
