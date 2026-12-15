-- =============================================================================
-- Migration 001: Separate Customer (users) and Seller (sellers) Accounts
-- Database: ecommerce_auth_db
--
-- Safe, idempotent migration:
--   1. Creates the dedicated `sellers` table with independent email uniqueness.
--   2. Copies existing `role = 'seller'` rows from `users` into `sellers`,
--      preserving UUIDs, password hashes, verification state, and timestamps.
--   3. Removes migrated seller rows from `users` only after verifying presence
--      in `sellers`.
--   4. Updates the `users.role` CHECK constraint to allow only `'user'`.
-- =============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- If a legacy non-auth `sellers` table (missing `password_hash`) exists in this DB,
-- preserve it as `sellers_legacy_profile_backup` before creating the auth `sellers` table.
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

CREATE INDEX IF NOT EXISTS idx_sellers_email_lower
ON sellers (LOWER(email));

CREATE INDEX IF NOT EXISTS idx_sellers_role
ON sellers (role);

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

COMMIT;
