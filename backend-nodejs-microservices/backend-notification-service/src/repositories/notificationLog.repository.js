import { query } from '../config/sql.js';

function mapLogRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    recipientEmail: row.recipient_email,
    notificationType: row.notification_type,
    subject: row.subject,
    provider: row.provider,
    status: row.status,
    errorMessage: row.error_message || null,
    metadata: row.metadata || {},
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

export const notificationLogRepository = {
  async createLog({
    id,
    recipientEmail,
    notificationType,
    subject,
    provider,
    status,
    errorMessage,
    metadata = {},
  }) {
    const res = await query(
      `INSERT INTO notification_logs (
         id, recipient_email, notification_type, subject, provider, status, error_message, metadata
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
       RETURNING *`,
      [
        id,
        recipientEmail,
        notificationType,
        subject,
        provider,
        status,
        errorMessage ?? null,
        JSON.stringify(metadata),
      ],
    );
    return mapLogRow(res.rows[0]);
  },

  async findLogs({ page = 1, limit = 20, type, status }) {
    const conditions = [];
    const params = [];

    if (type) {
      params.push(type);
      conditions.push(`notification_type = $${params.length}`);
    }
    if (status) {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (page - 1) * limit;

    const countRes = await query(
      `SELECT COUNT(*)::int AS total FROM notification_logs ${whereClause}`,
      params,
    );
    const dataRes = await query(
      `SELECT * FROM notification_logs ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
    );

    return {
      items: dataRes.rows.map(mapLogRow),
      totalItems: countRes.rows[0].total,
    };
  },
};
