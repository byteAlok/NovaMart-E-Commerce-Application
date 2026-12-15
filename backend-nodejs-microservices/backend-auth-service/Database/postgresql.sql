
-- =============================================================================
-- Auth Service - PostgreSQL Initialization
-- Database: ecommerce_auth_db
--
-- Run from Git Bash (project root):
-- psql -h localhost -p 5432 -U postgres -d postgres -f "Database/postgresql.sql"
-- =============================================================================


-- 1. Create Database
SELECT 'CREATE DATABASE ecommerce_auth_db'
WHERE NOT EXISTS (
    SELECT FROM pg_database WHERE datname = 'ecommerce_auth_db'
)\gexec

-- Connect to Auth database
\c ecommerce_auth_db;


-- 2. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- 3. Users Table (Customer accounts only)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user'
        CHECK (role = 'user'),
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 4. Sellers Table (Seller accounts only)
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'sellers'
    ) AND NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'sellers' AND column_name = 'password_hash'
    ) THEN
        ALTER TABLE sellers RENAME TO sellers_legacy_profile_backup;
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS sellers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'seller'
        CHECK (role = 'seller'),
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 5. Safe Idempotent Migration for Existing Shared `users` Tables
-- Preserves all existing Customer and Seller records without dropping tables.
DO $$
DECLARE
    constraint_name TEXT;
BEGIN
    IF EXISTS (SELECT 1 FROM users WHERE role = 'seller') THEN
        INSERT INTO sellers (
            id, email, password_hash, full_name, role, is_verified, is_active, created_at, updated_at
        )
        SELECT
            id, LOWER(email), password_hash, full_name, 'seller', is_verified, is_active, created_at, updated_at
        FROM users
        WHERE role = 'seller'
        ON CONFLICT (email) DO NOTHING;

        DELETE FROM users u
        WHERE u.role = 'seller'
          AND EXISTS (SELECT 1 FROM sellers s WHERE s.id = u.id);
    END IF;

    -- Replace any legacy role CHECK constraint on users that allowed 'seller'
    FOR constraint_name IN
        SELECT conname
        FROM pg_constraint
        WHERE conrelid = 'users'::regclass
          AND contype = 'c'
          AND pg_get_constraintdef(oid) ILIKE '%role%'
    LOOP
        EXECUTE format('ALTER TABLE users DROP CONSTRAINT %I', constraint_name);
    END LOOP;

    ALTER TABLE users
        ADD CONSTRAINT users_role_check CHECK (role = 'user');
END $$;


-- 6. Indexes
CREATE INDEX IF NOT EXISTS idx_users_email_lower
ON users (LOWER(email));

CREATE INDEX IF NOT EXISTS idx_users_role
ON users (role);

CREATE INDEX IF NOT EXISTS idx_sellers_email_lower
ON sellers (LOWER(email));

CREATE INDEX IF NOT EXISTS idx_sellers_role
ON sellers (role);


-- 7. Updated At Triggers
CREATE OR REPLACE FUNCTION set_users_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;

CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION set_users_updated_at();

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


-- 8. Seed Dummy Data
-- Password for all seed accounts: DemoPass123 (bcrypt cost 10)

INSERT INTO users (
    id, email, password_hash, full_name, role, is_verified, is_active
)
VALUES
(
    '550e8400-e29b-41d4-a716-446655440001',
    'buyer@example.com',
    '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW',
    'Alex Johnson',
    'user',
    TRUE,
    TRUE
),
(
    '550e8400-e29b-41d4-a716-446655440003',
    'unverified.buyer@example.com',
    '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW',
    'Pending User',
    'user',
    FALSE,
    TRUE
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO sellers (
    id, email, password_hash, full_name, role, is_verified, is_active
)
VALUES
(
    '660e8400-e29b-41d4-a716-446655440002',
    'seller@example.com',
    '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW',
    'TechNova Store Owner',
    'seller',
    TRUE,
    TRUE
)
ON CONFLICT (email) DO NOTHING;
