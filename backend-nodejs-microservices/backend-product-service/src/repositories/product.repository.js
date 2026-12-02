import { query, withTransaction } from '../config/sql.js';

const SORT_COLUMNS = {
  createdAt: 'p.created_at',
  price: 'p.price',
  averageRating: 'p.average_rating',
  title: 'p.title',
};

function mapCategoryRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description || '',
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

function mapProductRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    sellerId: row.seller_id,
    categoryId: row.category_id,
    categoryName: row.category_name || null,
    sku: row.sku,
    title: row.title,
    slug: row.slug,
    description: row.description,
    price: Number(row.price),
    currency: row.currency,
    stockQuantity: Number(row.stock_quantity),
    images: Array.isArray(row.images) ? row.images : [],
    averageRating: Number(row.average_rating || 0),
    reviewCount: Number(row.review_count || 0),
    isActive: Boolean(row.is_active),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

export const productRepository = {
  async findAllCategories() {
    const res = await query(
      `SELECT id, name, slug, description, created_at
       FROM categories
       ORDER BY name ASC`,
    );
    return res.rows.map(mapCategoryRow);
  },

  async findCategoryById(categoryId) {
    const res = await query(
      `SELECT id, name, slug, description, created_at
       FROM categories
       WHERE id = $1
       LIMIT 1`,
      [categoryId],
    );
    return mapCategoryRow(res.rows[0]);
  },

  async findProducts({
    page = 1,
    limit = 12,
    search,
    categoryId,
    sellerId,
    minPrice,
    maxPrice,
    inStock,
    includeInactive = false,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  }) {
    const conditions = [];
    const params = [];

    if (!includeInactive) {
      conditions.push('p.is_active = TRUE');
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(p.title ILIKE $${params.length} OR p.description ILIKE $${params.length})`);
    }
    if (categoryId) {
      params.push(categoryId);
      conditions.push(`p.category_id = $${params.length}`);
    }
    if (sellerId) {
      params.push(sellerId);
      conditions.push(`p.seller_id = $${params.length}`);
    }
    if (minPrice !== undefined) {
      params.push(minPrice);
      conditions.push(`p.price >= $${params.length}`);
    }
    if (maxPrice !== undefined) {
      params.push(maxPrice);
      conditions.push(`p.price <= $${params.length}`);
    }
    if (inStock === true) {
      conditions.push('p.stock_quantity > 0');
    } else if (inStock === false) {
      conditions.push('p.stock_quantity = 0');
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderCol = SORT_COLUMNS[sortBy] || SORT_COLUMNS.createdAt;
    const orderDir = sortOrder.toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    const offset = (page - 1) * limit;

    const countRes = await query(
      `SELECT COUNT(*)::int AS total FROM products p ${whereClause}`,
      params,
    );
    const totalItems = countRes.rows[0].total;

    const dataParams = [...params, limit, offset];
    const res = await query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ${whereClause}
       ORDER BY ${orderCol} ${orderDir}
       LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
      dataParams,
    );

    return {
      items: res.rows.map(mapProductRow),
      totalItems,
    };
  },

  async findById(productId) {
    const res = await query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = $1
       LIMIT 1`,
      [productId],
    );
    return mapProductRow(res.rows[0]);
  },

  async createProduct({
    id,
    sellerId,
    categoryId,
    sku,
    title,
    slug,
    description,
    price,
    currency,
    stockQuantity,
    isActive,
  }) {
    const res = await query(
      `INSERT INTO products (
         id, seller_id, category_id, sku, title, slug, description,
         price, currency, stock_quantity, is_active
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [id, sellerId, categoryId, sku, title, slug, description, price, currency, stockQuantity, isActive],
    );
    return this.findById(res.rows[0].id);
  },

  async updateProduct(productId, { categoryId, title, slug, description, price, currency, stockQuantity, isActive }) {
    const res = await query(
      `UPDATE products
       SET category_id = $2,
           title = $3,
           slug = $4,
           description = $5,
           price = $6,
           currency = $7,
           stock_quantity = $8,
           is_active = $9,
           updated_at = NOW()
       WHERE id = $1
       RETURNING id`,
      [productId, categoryId, title, slug, description, price, currency, stockQuantity, isActive],
    );
    if (res.rowCount === 0) return null;
    return this.findById(productId);
  },

  async updateImages(productId, images) {
    const res = await query(
      `UPDATE products
       SET images = $2::jsonb,
           updated_at = NOW()
       WHERE id = $1
       RETURNING id`,
      [productId, JSON.stringify(images)],
    );
    if (res.rowCount === 0) return null;
    return this.findById(productId);
  },

  async updateRatingStats(productId, { averageRating, reviewCount }) {
    await query(
      `UPDATE products
       SET average_rating = $2,
           review_count = $3,
           updated_at = NOW()
       WHERE id = $1`,
      [productId, averageRating, reviewCount],
    );
  },

  async deleteProduct(productId) {
    const res = await query('DELETE FROM products WHERE id = $1 RETURNING id', [productId]);
    return res.rowCount > 0;
  },

  async checkStockAvailability(items) {
    const productIds = [...new Set(items.map((item) => item.productId))];
    if (productIds.length === 0) return { available: true, insufficientItems: [] };

    const res = await query(
      `SELECT id, title, stock_quantity, is_active
       FROM products
       WHERE id = ANY($1::uuid[])`,
      [productIds],
    );

    const byId = new Map(res.rows.map((row) => [row.id, row]));
    const insufficientItems = [];

    for (const item of items) {
      const row = byId.get(item.productId);
      const requested = Number(item.quantity);
      if (!row || !row.is_active) {
        insufficientItems.push({
          productId: item.productId,
          title: row?.title || item.productId,
          availableStock: 0,
          requestedQuantity: requested,
          reason: !row ? 'Product not found' : 'Product is currently inactive',
        });
      } else if (Number(row.stock_quantity) < requested) {
        insufficientItems.push({
          productId: item.productId,
          title: row.title,
          availableStock: Number(row.stock_quantity),
          requestedQuantity: requested,
          reason:
            Number(row.stock_quantity) === 0
              ? 'Out of stock'
              : `Only ${row.stock_quantity} unit(s) left in stock`,
        });
      }
    }

    return {
      available: insufficientItems.length === 0,
      insufficientItems,
    };
  },

  async deductStock(items) {
    const totals = new Map();
    for (const item of items) {
      totals.set(item.productId, (totals.get(item.productId) || 0) + Number(item.quantity));
    }
    const sorted = [...totals.entries()].sort(([a], [b]) => a.localeCompare(b));

    return withTransaction(async (client) => {
      const updatedIds = [];
      for (const [productId, quantity] of sorted) {
        const res = await client.query(
          `UPDATE products
           SET stock_quantity = stock_quantity - $2,
               updated_at = NOW()
           WHERE id = $1 AND is_active = TRUE AND stock_quantity >= $2
           RETURNING id`,
          [productId, quantity],
        );

        if (res.rowCount === 0) {
          const check = await client.query(
            'SELECT id, title, stock_quantity, is_active FROM products WHERE id = $1 LIMIT 1',
            [productId],
          );
          const row = check.rows[0];
          const err = new Error(
            !row
              ? `Product ${productId} not found`
              : !row.is_active
                ? `${row.title} is currently unavailable`
                : `Insufficient stock for ${row.title} (available: ${row.stock_quantity}, requested: ${quantity})`,
          );
          err.code = 'INSUFFICIENT_STOCK';
          err.details = [
            {
              productId,
              title: row?.title || productId,
              availableStock: row ? Number(row.stock_quantity) : 0,
              requestedQuantity: quantity,
            },
          ];
          throw err;
        }
        updatedIds.push(res.rows[0].id);
      }

      const refreshed = await client.query(
        `SELECT p.*, c.name AS category_name
         FROM products p
         LEFT JOIN categories c ON c.id = p.category_id
         WHERE p.id = ANY($1::uuid[])`,
        [updatedIds],
      );
      return refreshed.rows.map(mapProductRow);
    });
  },
};
