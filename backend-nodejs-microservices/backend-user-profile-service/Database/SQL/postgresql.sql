-- =============================================================================
-- User Profile Service PostgreSQL Initialization Script
-- Database: ecommerce_user_profile_db
--
-- Requirements:
-- - PostgreSQL Server running on localhost:5432.
-- - PostgreSQL CLI (psql) installed and available in PATH.
--
-- Commands:
-- 1. Create Database:
-- psql -h localhost -p 5432 -U postgres -d postgres -c "CREATE DATABASE ecommerce_user_profile_db;"
--
-- 2. Execute Initialization Script:
-- psql -h localhost -p 5432 -U postgres -d ecommerce_user_profile_db -f "Database/SQL/postgresql.sql"
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL,
    first_name VARCHAR(80) NOT NULL DEFAULT '',
    last_name VARCHAR(80) NOT NULL DEFAULT '',
    phone VARCHAR(30),
    date_of_birth DATE,
    gender VARCHAR(30) CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
    avatar_url TEXT,
    avatar_storage_key TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles (user_id);

CREATE TABLE IF NOT EXISTS addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    label VARCHAR(50) NOT NULL,
    recipient_name VARCHAR(120) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    street_line1 VARCHAR(200) NOT NULL,
    street_line2 VARCHAR(200),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    country VARCHAR(100) NOT NULL,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_addresses_user_id ON addresses (user_id);

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION set_user_profile_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON profiles;
CREATE TRIGGER trg_profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION set_user_profile_updated_at();

DROP TRIGGER IF EXISTS trg_addresses_updated_at ON addresses;
CREATE TRIGGER trg_addresses_updated_at
BEFORE UPDATE ON addresses
FOR EACH ROW
EXECUTE FUNCTION set_user_profile_updated_at();

-- =============================================================================
-- Seed Dummy Data (aligned with Auth Service seed user 550e8400-...-0001)
-- =============================================================================
INSERT INTO profiles (id, user_id, email, first_name, last_name, phone, date_of_birth, gender)
VALUES (
    '110e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440001',
    'buyer@example.com',
    'Alex',
    'Johnson',
    '+1-555-0142',
    '1995-06-15',
    'prefer_not_to_say'
)
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO addresses (
    id, user_id, label, recipient_name, phone, street_line1, street_line2,
    city, state, postal_code, country, is_default
)
VALUES (
    'a1b2c3d4-e5f6-4789-abcd-1234567890ef',
    '550e8400-e29b-41d4-a716-446655440001',
    'Home',
    'Alex Johnson',
    '+1-555-0142',
    '742 Evergreen Terrace',
    'Apt 4B',
    'Austin',
    'TX',
    '78701',
    'US',
    TRUE
)
ON CONFLICT (id) DO NOTHING;
