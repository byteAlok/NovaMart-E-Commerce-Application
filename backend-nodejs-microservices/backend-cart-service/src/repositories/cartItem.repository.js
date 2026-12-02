import crypto from 'node:crypto';
import { query } from '../config/sql.js';

function mapCartItemRow(row) {
  if (!row) return null;
  return {
    productId: row.product_id,
    sellerId: row.seller_id,
    productTitle: row.product_title,
    productImage: row.product_image || null,
    unitPrice: Number(row.unit_price),
    quantity: Number(row.quantity),
    currency: row.currency || 'USD',
  };
}

export const cartItemRepository = {
  async findByUserId(userId) {
    const res = await query(
      `SELECT id, user_id, product_id, seller_id, product_title, product_image,
              unit_price, quantity, currency, created_at, updated_at
       FROM cart_items
       WHERE user_id = $1
       ORDER BY created_at ASC`,
      [userId],
    );
    return res.rows.map(mapCartItemRow);
  },

  async upsertAddItem(userId, item) {
    const id = crypto.randomUUID();
    await query(
      `INSERT INTO cart_items (
         id, user_id, product_id, seller_id, product_title, product_image,
         unit_price, quantity, currency
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET
         seller_id = EXCLUDED.seller_id,
         product_title = EXCLUDED.product_title,
         product_image = EXCLUDED.product_image,
         unit_price = EXCLUDED.unit_price,
         quantity = LEAST(99, cart_items.quantity + EXCLUDED.quantity),
         currency = EXCLUDED.currency,
         updated_at = NOW()`,
      [
        id,
        userId,
        item.productId,
        item.sellerId,
        item.productTitle,
        item.productImage ?? null,
        item.unitPrice,
        item.quantity,
        item.currency || 'USD',
      ],
    );
    return this.findByUserId(userId);
  },

  async updateItemQuantity(userId, productId, quantity) {
    const res = await query(
      `UPDATE cart_items
       SET quantity = $3, updated_at = NOW()
       WHERE user_id = $1 AND product_id = $2
       RETURNING id`,
      [userId, productId, quantity],
    );
    if (res.rowCount === 0) return null;
    return this.findByUserId(userId);
  },

  async removeItem(userId, productId) {
    const res = await query(
      'DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2 RETURNING id',
      [userId, productId],
    );
    if (res.rowCount === 0) return null;
    return this.findByUserId(userId);
  },

  async clearCart(userId) {
    await query('DELETE FROM cart_items WHERE user_id = $1', [userId]);
    return [];
  },
};
