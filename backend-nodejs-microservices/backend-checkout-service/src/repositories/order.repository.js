import crypto from 'node:crypto';
import { query, withTransaction } from '../config/sql.js';

function mapOrderItemRow(row) {
  return {
    id: row.id,
    productId: row.product_id,
    sellerId: row.seller_id,
    productTitle: row.product_title,
    unitPrice: Number(row.unit_price),
    quantity: Number(row.quantity),
    lineTotal: Number(row.line_total),
  };
}

function mapOrderRow(row, items = []) {
  if (!row) return null;
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    userEmail: row.user_email,
    status: row.status,
    paymentStatus: row.payment_status,
    paymentId: row.payment_id || null,
    subtotal: Number(row.subtotal),
    taxAmount: Number(row.tax_amount),
    shippingFee: Number(row.shipping_fee),
    totalAmount: Number(row.total_amount),
    currency: row.currency,
    shippingAddress: row.shipping_address,
    items,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

export const orderRepository = {
  async createOrder({
    id,
    orderNumber,
    userId,
    userEmail,
    subtotal,
    taxAmount,
    shippingFee,
    totalAmount,
    currency,
    shippingAddress,
    items,
  }) {
    return withTransaction(async (client) => {
      const orderRes = await client.query(
        `INSERT INTO orders (
           id, order_number, user_id, user_email, status, payment_status,
           subtotal, tax_amount, shipping_fee, total_amount, currency, shipping_address
         )
         VALUES ($1, $2, $3, $4, 'pending_payment', 'pending', $5, $6, $7, $8, $9, $10::jsonb)
         RETURNING *`,
        [
          id,
          orderNumber,
          userId,
          userEmail,
          subtotal,
          taxAmount,
          shippingFee,
          totalAmount,
          currency,
          JSON.stringify(shippingAddress),
        ],
      );

      const insertedItems = [];
      for (const item of items) {
        const itemRes = await client.query(
          `INSERT INTO order_items (
             id, order_id, product_id, seller_id, product_title, unit_price, quantity, line_total
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           RETURNING *`,
          [
            crypto.randomUUID(),
            id,
            item.productId,
            item.sellerId,
            item.productTitle,
            item.unitPrice,
            item.quantity,
            item.lineTotal,
          ],
        );
        insertedItems.push(mapOrderItemRow(itemRes.rows[0]));
      }

      return mapOrderRow(orderRes.rows[0], insertedItems);
    });
  },

  async updateOrderPaymentStatus(orderId, { status, paymentStatus, paymentId }) {
    await query(
      `UPDATE orders
       SET status = $2,
           payment_status = $3,
           payment_id = $4,
           updated_at = NOW()
       WHERE id = $1`,
      [orderId, status, paymentStatus, paymentId ?? null],
    );
    return this.findById(orderId);
  },

  async findById(orderId) {
    const orderRes = await query('SELECT * FROM orders WHERE id = $1 LIMIT 1', [orderId]);
    if (orderRes.rowCount === 0) return null;

    const itemsRes = await query(
      'SELECT * FROM order_items WHERE order_id = $1 ORDER BY created_at ASC',
      [orderId],
    );
    return mapOrderRow(orderRes.rows[0], itemsRes.rows.map(mapOrderItemRow));
  },
};
