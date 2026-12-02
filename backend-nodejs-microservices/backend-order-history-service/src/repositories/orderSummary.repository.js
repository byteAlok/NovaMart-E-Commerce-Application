import crypto from 'node:crypto';
import { query } from '../config/sql.js';

function mapOrderSummaryRow(row) {
  if (!row) return null;
  const items = Array.isArray(row.items_snapshot) ? row.items_snapshot : [];
  const totalAmount = row.total_amount !== null ? Number(row.total_amount) : 0;
  const subtotal =
    row.subtotal !== null && row.subtotal !== undefined
      ? Number(row.subtotal)
      : Number(
          items.reduce((sum, item) => sum + Number(item.lineTotal ?? Number(item.unitPrice || 0) * Number(item.quantity || 0)), 0).toFixed(2),
        );
  const taxAmount =
    row.tax_amount !== null && row.tax_amount !== undefined ? Number(row.tax_amount) : null;
  const shippingFee =
    row.shipping_fee !== null && row.shipping_fee !== undefined ? Number(row.shipping_fee) : null;

  return {
    id: row.id,
    orderId: row.order_id,
    orderNumber: row.order_number || null,
    userId: row.user_id,
    userEmail: row.user_email || null,
    sellerIds: Array.isArray(row.seller_ids) ? row.seller_ids : [],
    items,
    shippingAddress: row.shipping_address || null,
    subtotal,
    taxAmount,
    shippingFee,
    totalAmount,
    currency: row.currency || 'USD',
    orderStatus: row.order_status || 'pending_payment',
    paymentStatus: row.payment_status || 'pending',
    paymentMethod: row.payment_method || null,
    paymentId: row.payment_id || null,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

export const orderSummaryRepository = {
  async upsertOrderSummary({
    orderId,
    orderNumber,
    userId,
    userEmail,
    sellerIds,
    items,
    shippingAddress,
    subtotal,
    taxAmount,
    shippingFee,
    totalAmount,
    currency,
    orderStatus,
    paymentStatus,
    paymentMethod,
    paymentId,
  }) {
    const id = crypto.randomUUID();
    const res = await query(
      `INSERT INTO order_summary (
         id, order_id, order_number, user_id, user_email, seller_ids, items_snapshot,
         shipping_address, subtotal, tax_amount, shipping_fee,
         total_amount, currency, order_status, payment_status, payment_method, payment_id
       )
       VALUES (
         $1::uuid, $2::uuid, $3::varchar, $4::uuid, $5::varchar, COALESCE($6::jsonb, '[]'::jsonb), COALESCE($7::jsonb, '[]'::jsonb),
         $8::jsonb, $9::numeric, $10::numeric, $11::numeric,
         COALESCE($12::numeric, 0), COALESCE($13::varchar, 'USD'), COALESCE($14::varchar, 'pending_payment'),
         COALESCE($15::varchar, 'pending'), $16::varchar, $17::uuid
       )
       ON CONFLICT (order_id)
       DO UPDATE SET
         order_number = COALESCE($3::varchar, order_summary.order_number),
         user_email = COALESCE($5::varchar, order_summary.user_email),
         seller_ids = CASE WHEN $6::jsonb IS NOT NULL THEN $6::jsonb ELSE order_summary.seller_ids END,
         items_snapshot = CASE WHEN $7::jsonb IS NOT NULL THEN $7::jsonb ELSE order_summary.items_snapshot END,
         shipping_address = CASE WHEN $8::jsonb IS NOT NULL THEN $8::jsonb ELSE order_summary.shipping_address END,
         subtotal = COALESCE($9::numeric, order_summary.subtotal),
         tax_amount = COALESCE($10::numeric, order_summary.tax_amount),
         shipping_fee = COALESCE($11::numeric, order_summary.shipping_fee),
         total_amount = COALESCE($12::numeric, order_summary.total_amount),
         currency = COALESCE($13::varchar, order_summary.currency),
         order_status = COALESCE($14::varchar, order_summary.order_status),
         payment_status = COALESCE($15::varchar, order_summary.payment_status),
         payment_method = COALESCE($16::varchar, order_summary.payment_method),
         payment_id = COALESCE($17::uuid, order_summary.payment_id),
         updated_at = NOW()
       RETURNING *`,
      [
        id,
        orderId,
        orderNumber ?? null,
        userId,
        userEmail ?? null,
        sellerIds ? JSON.stringify(sellerIds) : null,
        items ? JSON.stringify(items) : null,
        shippingAddress ? JSON.stringify(shippingAddress) : null,
        subtotal ?? null,
        taxAmount ?? null,
        shippingFee ?? null,
        totalAmount ?? null,
        currency ?? null,
        orderStatus ?? null,
        paymentStatus ?? null,
        paymentMethod ?? null,
        paymentId ?? null,
      ],
    );
    return mapOrderSummaryRow(res.rows[0]);
  },

  async findByOrderId(orderId) {
    const res = await query('SELECT * FROM order_summary WHERE order_id = $1 LIMIT 1', [orderId]);
    return mapOrderSummaryRow(res.rows[0]);
  },

  async findByUserId(userId, { page = 1, limit = 10, status, sortOrder = 'desc' }) {
    const conditions = ['user_id = $1'];
    const params = [userId];

    if (status) {
      params.push(status);
      conditions.push(`order_status = $${params.length}`);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;
    const dir = sortOrder === 'asc' ? 'ASC' : 'DESC';
    const offset = (page - 1) * limit;

    const countRes = await query(`SELECT COUNT(*)::int AS total FROM order_summary ${whereClause}`, params);
    const dataRes = await query(
      `SELECT * FROM order_summary ${whereClause}
       ORDER BY created_at ${dir}
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
    );

    return {
      items: dataRes.rows.map(mapOrderSummaryRow),
      totalItems: countRes.rows[0].total,
    };
  },

  async findBySellerId(sellerId, { page = 1, limit = 10, status, sortOrder = 'desc' }) {
    const conditions = [`seller_ids @> jsonb_build_array($1::text)`];
    const params = [sellerId];

    if (status) {
      params.push(status);
      conditions.push(`order_status = $${params.length}`);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;
    const dir = sortOrder === 'asc' ? 'ASC' : 'DESC';
    const offset = (page - 1) * limit;

    const countRes = await query(`SELECT COUNT(*)::int AS total FROM order_summary ${whereClause}`, params);
    const dataRes = await query(
      `SELECT * FROM order_summary ${whereClause}
       ORDER BY created_at ${dir}
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
    );

    return {
      items: dataRes.rows.map(mapOrderSummaryRow),
      totalItems: countRes.rows[0].total,
    };
  },
};
