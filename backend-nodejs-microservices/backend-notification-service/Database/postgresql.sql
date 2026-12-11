
-- =============================================================================
-- Notification Service - PostgreSQL Initialization
-- Database: ecommerce_notification_db
--
-- Run from Git Bash (project root):
-- psql -h localhost -p 5432 -U postgres -d postgres -f "Database/postgresql.sql"
-- =============================================================================


-- 1. Create Database
SELECT 'CREATE DATABASE ecommerce_notification_db'
WHERE NOT EXISTS (
    SELECT FROM pg_database WHERE datname = 'ecommerce_notification_db'
)\gexec

-- Connect to Notification database
\c ecommerce_notification_db;


-- 2. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- 3. Notification Logs Table
CREATE TABLE IF NOT EXISTS notification_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_email VARCHAR(255) NOT NULL,
    notification_type VARCHAR(50) NOT NULL
        CHECK (notification_type IN ('otp_email', 'order_confirmation')),
    subject VARCHAR(255) NOT NULL,
    provider VARCHAR(20) NOT NULL
        CHECK (provider IN ('console', 'smtp')),
    status VARCHAR(20) NOT NULL
        CHECK (status IN ('sent', 'failed')),
    error_message TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 4. Indexes
CREATE INDEX IF NOT EXISTS idx_notification_logs_recipient
ON notification_logs (recipient_email);

CREATE INDEX IF NOT EXISTS idx_notification_logs_type
ON notification_logs (notification_type);


-- 5. Seed Dummy Data
INSERT INTO notification_logs (
    id,
    recipient_email,
    notification_type,
    subject,
    provider,
    status,
    error_message,
    metadata
)
VALUES
(
    'cc0e8400-e29b-41d4-a716-446655440011',
    'buyer@example.com',
    'otp_email',
    'Verify your email address (OTP: 482910)',
    'console',
    'sent',
    NULL,
    '{"expiresInMinutes": 10}'::jsonb
),
(
    'cc0e8400-e29b-41d4-a716-446655440012',
    'buyer@example.com',
    'order_confirmation',
    'Order Confirmed: ORD-20261201-100001',
    'console',
    'sent',
    NULL,
    '{"orderId":"aa0e8400-e29b-41d4-a716-446655440099","orderNumber":"ORD-20261201-100001"}'::jsonb
)
ON CONFLICT (id) DO NOTHING;
