import { query, withTransaction } from '../config/sql.js';

function mapTransactionRow(row) {
  return {
    id: row.id,
    transactionType: row.transaction_type,
    amount: Number(row.amount),
    status: row.status,
    gatewayTransactionId: row.gateway_transaction_id,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

function mapPaymentRow(row, transactions = []) {
  if (!row) return null;
  return {
    paymentId: row.id,
    orderId: row.order_id,
    userId: row.user_id,
    amount: Number(row.amount),
    currency: row.currency,
    paymentMethod: row.payment_method,
    status: row.status,
    gatewayReference: row.gateway_reference,
    failureReason: row.failure_reason || null,
    transactions,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

export const paymentRepository = {
  async createPaymentWithTransaction({
    paymentId,
    transactionId,
    orderId,
    userId,
    amount,
    currency,
    paymentMethod,
    status,
    gatewayReference,
    failureReason,
    gatewayTransactionId,
  }) {
    return withTransaction(async (client) => {
      const pRes = await client.query(
        `INSERT INTO payments (
           id, order_id, user_id, amount, currency, payment_method,
           status, gateway_reference, failure_reason
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [
          paymentId,
          orderId,
          userId,
          amount,
          currency,
          paymentMethod,
          status,
          gatewayReference,
          failureReason ?? null,
        ],
      );

      const tRes = await client.query(
        `INSERT INTO transactions (
           id, payment_id, transaction_type, amount, status, gateway_transaction_id
         )
         VALUES ($1, $2, 'charge', $3, $4, $5)
         RETURNING *`,
        [transactionId, paymentId, amount, status, gatewayTransactionId],
      );

      return mapPaymentRow(pRes.rows[0], [mapTransactionRow(tRes.rows[0])]);
    });
  },

  async findById(paymentId) {
    const pRes = await query('SELECT * FROM payments WHERE id = $1 LIMIT 1', [paymentId]);
    if (pRes.rowCount === 0) return null;

    const tRes = await query(
      'SELECT * FROM transactions WHERE payment_id = $1 ORDER BY created_at DESC',
      [paymentId],
    );
    return mapPaymentRow(pRes.rows[0], tRes.rows.map(mapTransactionRow));
  },

  async findLatestByOrderId(orderId) {
    const pRes = await query(
      'SELECT * FROM payments WHERE order_id = $1 ORDER BY created_at DESC LIMIT 1',
      [orderId],
    );
    if (pRes.rowCount === 0) return null;

    const payment = pRes.rows[0];
    const tRes = await query(
      'SELECT * FROM transactions WHERE payment_id = $1 ORDER BY created_at DESC',
      [payment.id],
    );
    return mapPaymentRow(payment, tRes.rows.map(mapTransactionRow));
  },
};
