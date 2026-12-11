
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


-- 3. Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user'
        CHECK (role IN ('user', 'seller')),
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 4. Indexes
CREATE INDEX IF NOT EXISTS idx_users_email_lower
ON users (LOWER(email));

CREATE INDEX IF NOT EXISTS idx_users_role
ON users (role);


-- 5. Updated At Trigger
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


-- 6. Seed Dummy Data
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
    '660e8400-e29b-41d4-a716-446655440002',
    'seller@example.com',
    '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW',
    'TechNova Store Owner',
    'seller',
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
