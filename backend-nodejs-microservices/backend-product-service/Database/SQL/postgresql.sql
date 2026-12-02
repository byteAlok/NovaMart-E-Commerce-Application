-- =============================================================================
-- Product Service PostgreSQL Initialization Script
-- Database: ecommerce_product_db
--
-- Requirements:
-- - PostgreSQL Server running on localhost:5432.
-- - PostgreSQL CLI (psql) installed and available in PATH.
--
-- Commands:
-- 1. Create Database:
-- psql -h localhost -p 5432 -U postgres -d postgres -c "CREATE DATABASE ecommerce_product_db;"
--
-- 2. Execute Initialization Script:
-- psql -h localhost -p 5432 -U postgres -d ecommerce_product_db -f "Database/SQL/postgresql.sql"
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    description TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    sku VARCHAR(64) NOT NULL UNIQUE,
    title VARCHAR(180) NOT NULL,
    slug VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    price NUMERIC(12, 2) NOT NULL CHECK (price > 0),
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    images JSONB NOT NULL DEFAULT '[]'::jsonb,
    average_rating NUMERIC(3, 2) NOT NULL DEFAULT 0,
    review_count INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_seller_id ON products (seller_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products (category_id);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products (is_active);

CREATE OR REPLACE FUNCTION set_product_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_categories_updated_at ON categories;
CREATE TRIGGER trg_categories_updated_at
BEFORE UPDATE ON categories
FOR EACH ROW
EXECUTE FUNCTION set_product_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON products;
CREATE TRIGGER trg_products_updated_at
BEFORE UPDATE ON products
FOR EACH ROW
EXECUTE FUNCTION set_product_updated_at();

-- =============================================================================
-- Seed Standardized Top 10 Product Categories
-- =============================================================================
INSERT INTO categories (id, name, slug, description)
VALUES
    ('880e8400-e29b-41d4-a716-446655440001', 'Electronics', 'electronics', 'Smartphones, laptops, audio gear, cameras, and smart devices'),
    ('880e8400-e29b-41d4-a716-446655440010', 'Fashion', 'fashion', 'Apparel, footwear, watches, bags, and everyday style'),
    ('880e8400-e29b-41d4-a716-446655440015', 'Home & Kitchen', 'home-kitchen', 'Cookware, kitchen appliances, lighting, and home essentials'),
    ('880e8400-e29b-41d4-a716-446655440019', 'Beauty & Personal Care', 'beauty-personal-care', 'Skincare, grooming kits, haircare, and personal wellness'),
    ('880e8400-e29b-41d4-a716-446655440022', 'Grocery & Food', 'grocery-food', 'Coffee, tea, gourmet snacks, staples, and pantry essentials'),
    ('880e8400-e29b-41d4-a716-446655440017', 'Furniture', 'furniture', 'Chairs, desks, tables, storage shelves, and home decor'),
    ('880e8400-e29b-41d4-a716-446655440020', 'Sports & Fitness', 'sports-fitness', 'Workout equipment, yoga mats, cycling gear, and activewear'),
    ('880e8400-e29b-41d4-a716-446655440021', 'Books & Stationery', 'books-stationery', 'Books, notebooks, pens, planners, and office supplies'),
    ('880e8400-e29b-41d4-a716-446655440024', 'Toys & Games', 'toys-games', 'Board games, puzzles, educational kits, and kids toys'),
    ('880e8400-e29b-41d4-a716-446655440025', 'Automotive', 'automotive', 'Car accessories, detailing care, helmets, and bike gear')
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description;

INSERT INTO products (
    id, seller_id, category_id, sku, title, slug, description,
    price, currency, stock_quantity, images, average_rating, review_count, is_active
)
VALUES
    (
        '770e8400-e29b-41d4-a716-446655440010',
        '660e8400-e29b-41d4-a716-446655440002',
        '880e8400-e29b-41d4-a716-446655440001',
        'TN-KEY-001',
        'Mechanical Wireless Keyboard',
        'mechanical-wireless-keyboard',
        'Compact 75% hot-swappable wireless mechanical keyboard with aluminum frame.',
        129.99,
        'USD',
        45,
        '[]'::jsonb,
        5.00,
        1,
        TRUE
    ),
    (
        '770e8400-e29b-41d4-a716-446655440011',
        '660e8400-e29b-41d4-a716-446655440002',
        '880e8400-e29b-41d4-a716-446655440001',
        'TN-STD-002',
        'Aluminum Laptop Riser Stand',
        'aluminum-laptop-riser-stand',
        'Adjustable anodized aluminum desk stand for ergonomic posture.',
        49.50,
        'USD',
        80,
        '[]'::jsonb,
        0.00,
        0,
        TRUE
    )
ON CONFLICT (sku) DO NOTHING;
