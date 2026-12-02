-- =============================================================================
-- Seller Profile Service PostgreSQL Initialization Script
-- Database: ecommerce_seller_profile_db
--
-- Requirements:
-- - PostgreSQL Server running on localhost:5432.
-- - PostgreSQL CLI (psql) installed and available in PATH.
--
-- Commands:
-- 1. Create Database:
-- psql -h localhost -p 5432 -U postgres -d postgres -c "CREATE DATABASE ecommerce_seller_profile_db;"
--
-- 2. Execute Initialization Script:
-- psql -h localhost -p 5432 -U postgres -d ecommerce_seller_profile_db -f "Database/SQL/postgresql.sql"
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS sellers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL,
    store_name VARCHAR(120) NOT NULL,
    store_slug VARCHAR(140) NOT NULL UNIQUE,
    description TEXT NOT NULL DEFAULT '',
    business_email VARCHAR(255) NOT NULL,
    business_phone VARCHAR(30) NOT NULL,
    tax_id VARCHAR(60),
    business_address VARCHAR(300) NOT NULL,
    logo_url TEXT,
    logo_storage_key TEXT,
    bank_account_holder VARCHAR(120),
    bank_name VARCHAR(120),
    bank_account_number_masked VARCHAR(30),
    bank_routing_code VARCHAR(30),
    verification_status VARCHAR(30) NOT NULL DEFAULT 'pending'
        CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sellers_user_id ON sellers (user_id);
CREATE INDEX IF NOT EXISTS idx_sellers_store_slug ON sellers (store_slug);

CREATE OR REPLACE FUNCTION set_sellers_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sellers_updated_at ON sellers;
CREATE TRIGGER trg_sellers_updated_at
BEFORE UPDATE ON sellers
FOR EACH ROW
EXECUTE FUNCTION set_sellers_updated_at();

-- =============================================================================
-- Seed Dummy Data (aligned with Auth Service seed seller 660e8400-...-0002)
-- =============================================================================
INSERT INTO sellers (
    id, user_id, email, store_name, store_slug, description,
    business_email, business_phone, tax_id, business_address,
    bank_account_holder, bank_name, bank_account_number_masked, bank_routing_code,
    verification_status
)
VALUES (
    '220e8400-e29b-41d4-a716-446655440002',
    '660e8400-e29b-41d4-a716-446655440002',
    'seller@example.com',
    'TechNova Gear',
    'technova-gear',
    'Curated electronics, mechanical keyboards, and workspace accessories.',
    'support@technovagear.com',
    '+1-555-0199',
    'US-TIN-99281',
    '100 Commerce Blvd, Seattle, WA 98101',
    'TechNova LLC',
    'Silicon Valley Bank',
    '****4821',
    '121000358',
    'verified'
)
ON CONFLICT (user_id) DO NOTHING;
