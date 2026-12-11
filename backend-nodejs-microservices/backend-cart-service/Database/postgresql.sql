-- =============================================================================
-- Cart Service - PostgreSQL Initialization
-- Database: ecommerce_cart_db
--
-- Run from Git Bash (project root):
-- psql -h localhost -p 5432 -U postgres -d postgres -f "Database/postgresql.sql"
-- =============================================================================


-- 1. Create Database
SELECT 'CREATE DATABASE ecommerce_cart_db'
WHERE NOT EXISTS (
    SELECT FROM pg_database WHERE datname = 'ecommerce_cart_db'
)\gexec

-- Connect to the Cart database
\c ecommerce_cart_db;


-- =============================================================================
-- 2. Enable UUID Extension
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- =============================================================================
-- 3. Cart Items Table
-- =============================================================================

CREATE TABLE IF NOT EXISTS cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    product_id UUID NOT NULL,
    seller_id UUID NOT NULL,
    product_title VARCHAR(180) NOT NULL,
    product_image TEXT,
    unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price > 0),
    quantity INTEGER NOT NULL CHECK (quantity > 0 AND quantity <= 99),
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_cart_user_product UNIQUE (user_id, product_id)
);


-- =============================================================================
-- 4. Indexes
-- =============================================================================

CREATE INDEX IF NOT EXISTS idx_cart_items_user_id
ON cart_items (user_id);


-- =============================================================================
-- 5. Updated At Trigger
-- =============================================================================

CREATE OR REPLACE FUNCTION set_cart_items_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_cart_items_updated_at ON cart_items;

CREATE TRIGGER trg_cart_items_updated_at
BEFORE UPDATE ON cart_items
FOR EACH ROW
EXECUTE FUNCTION set_cart_items_updated_at();


-- =============================================================================
-- 6. Seed Dummy Data
-- =============================================================================

INSERT INTO cart_items (
    id,
    user_id,
    product_id,
    seller_id,
    product_title,
    product_image,
    unit_price,
    quantity,
    currency
)
VALUES (
    '330e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440001',
    '770e8400-e29b-41d4-a716-446655440010',
    '660e8400-e29b-41d4-a716-446655440002',
    'Mechanical Wireless Keyboard',
    NULL,
    129.99,
    1,
    'USD'
)
ON CONFLICT (user_id, product_id) DO NOTHING;


-- =============================================================================
-- Initialization Completed
-- =============================================================================
