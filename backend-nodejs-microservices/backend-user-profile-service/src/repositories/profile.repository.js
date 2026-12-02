import { query, withTransaction } from '../config/sql.js';

function formatDateOnly(val) {
  if (!val) return null;
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val).slice(0, 10);
}

function mapProfileRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    email: row.email,
    firstName: row.first_name || '',
    lastName: row.last_name || '',
    phone: row.phone || null,
    dateOfBirth: formatDateOnly(row.date_of_birth),
    gender: row.gender || null,
    avatarUrl: row.avatar_url || null,
    avatarStorageKey: row.avatar_storage_key || null,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

function mapAddressRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    label: row.label,
    recipientName: row.recipient_name,
    phone: row.phone,
    streetLine1: row.street_line1,
    streetLine2: row.street_line2 || null,
    city: row.city,
    state: row.state,
    postalCode: row.postal_code,
    country: row.country,
    isDefault: Boolean(row.is_default),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

export const profileRepository = {
  async findProfileByUserId(userId) {
    const res = await query(
      `SELECT id, user_id, email, first_name, last_name, phone, date_of_birth, gender,
              avatar_url, avatar_storage_key, created_at, updated_at
       FROM profiles
       WHERE user_id = $1
       LIMIT 1`,
      [userId],
    );
    return mapProfileRow(res.rows[0]);
  },

  async upsertProfile({ id, userId, email, firstName, lastName, phone, dateOfBirth, gender }) {
    const res = await query(
      `INSERT INTO profiles (id, user_id, email, first_name, last_name, phone, date_of_birth, gender)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (user_id)
       DO UPDATE SET
         email = EXCLUDED.email,
         first_name = EXCLUDED.first_name,
         last_name = EXCLUDED.last_name,
         phone = EXCLUDED.phone,
         date_of_birth = EXCLUDED.date_of_birth,
         gender = EXCLUDED.gender,
         updated_at = NOW()
       RETURNING id, user_id, email, first_name, last_name, phone, date_of_birth, gender,
                 avatar_url, avatar_storage_key, created_at, updated_at`,
      [id, userId, email, firstName, lastName, phone ?? null, dateOfBirth ?? null, gender ?? null],
    );
    return mapProfileRow(res.rows[0]);
  },

  async updateAvatar({ id, userId, email, avatarUrl, avatarStorageKey }) {
    const res = await query(
      `INSERT INTO profiles (id, user_id, email, avatar_url, avatar_storage_key)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id)
       DO UPDATE SET
         avatar_url = EXCLUDED.avatar_url,
         avatar_storage_key = EXCLUDED.avatar_storage_key,
         updated_at = NOW()
       RETURNING id, user_id, email, first_name, last_name, phone, date_of_birth, gender,
                 avatar_url, avatar_storage_key, created_at, updated_at`,
      [id, userId, email, avatarUrl, avatarStorageKey],
    );
    return mapProfileRow(res.rows[0]);
  },

  async findAddressesByUserId(userId) {
    const res = await query(
      `SELECT id, user_id, label, recipient_name, phone, street_line1, street_line2,
              city, state, postal_code, country, is_default, created_at, updated_at
       FROM addresses
       WHERE user_id = $1
       ORDER BY is_default DESC, created_at DESC`,
      [userId],
    );
    return res.rows.map(mapAddressRow);
  },

  async findAddressById(addressId, userId) {
    const res = await query(
      `SELECT id, user_id, label, recipient_name, phone, street_line1, street_line2,
              city, state, postal_code, country, is_default, created_at, updated_at
       FROM addresses
       WHERE id = $1 AND user_id = $2
       LIMIT 1`,
      [addressId, userId],
    );
    return mapAddressRow(res.rows[0]);
  },

  async createAddress({
    id,
    userId,
    label,
    recipientName,
    phone,
    streetLine1,
    streetLine2,
    city,
    state,
    postalCode,
    country,
    isDefault,
  }) {
    return withTransaction(async (client) => {
      const countRes = await client.query(
        'SELECT COUNT(*)::int AS total FROM addresses WHERE user_id = $1',
        [userId],
      );
      const shouldBeDefault = Boolean(isDefault) || countRes.rows[0].total === 0;

      if (shouldBeDefault) {
        await client.query(
          'UPDATE addresses SET is_default = FALSE, updated_at = NOW() WHERE user_id = $1',
          [userId],
        );
      }

      const res = await client.query(
        `INSERT INTO addresses (
           id, user_id, label, recipient_name, phone, street_line1, street_line2,
           city, state, postal_code, country, is_default
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         RETURNING id, user_id, label, recipient_name, phone, street_line1, street_line2,
                   city, state, postal_code, country, is_default, created_at, updated_at`,
        [
          id,
          userId,
          label,
          recipientName,
          phone,
          streetLine1,
          streetLine2 ?? null,
          city,
          state,
          postalCode,
          country,
          shouldBeDefault,
        ],
      );
      return mapAddressRow(res.rows[0]);
    });
  },

  async updateAddress({
    addressId,
    userId,
    label,
    recipientName,
    phone,
    streetLine1,
    streetLine2,
    city,
    state,
    postalCode,
    country,
    isDefault,
  }) {
    return withTransaction(async (client) => {
      if (isDefault === true) {
        await client.query(
          'UPDATE addresses SET is_default = FALSE, updated_at = NOW() WHERE user_id = $1 AND id <> $2',
          [userId, addressId],
        );
      }

      const res = await client.query(
        `UPDATE addresses
         SET label = $3,
             recipient_name = $4,
             phone = $5,
             street_line1 = $6,
             street_line2 = $7,
             city = $8,
             state = $9,
             postal_code = $10,
             country = $11,
             is_default = COALESCE($12, is_default),
             updated_at = NOW()
         WHERE id = $1 AND user_id = $2
         RETURNING id, user_id, label, recipient_name, phone, street_line1, street_line2,
                   city, state, postal_code, country, is_default, created_at, updated_at`,
        [
          addressId,
          userId,
          label,
          recipientName,
          phone,
          streetLine1,
          streetLine2 ?? null,
          city,
          state,
          postalCode,
          country,
          typeof isDefault === 'boolean' ? isDefault : null,
        ],
      );
      return mapAddressRow(res.rows[0]);
    });
  },

  async setDefaultAddress(addressId, userId) {
    return withTransaction(async (client) => {
      const existing = await client.query(
        'SELECT id FROM addresses WHERE id = $1 AND user_id = $2 LIMIT 1',
        [addressId, userId],
      );
      if (existing.rowCount === 0) return null;

      await client.query(
        'UPDATE addresses SET is_default = FALSE, updated_at = NOW() WHERE user_id = $1',
        [userId],
      );

      const res = await client.query(
        `UPDATE addresses
         SET is_default = TRUE, updated_at = NOW()
         WHERE id = $1 AND user_id = $2
         RETURNING id, user_id, label, recipient_name, phone, street_line1, street_line2,
                   city, state, postal_code, country, is_default, created_at, updated_at`,
        [addressId, userId],
      );
      return mapAddressRow(res.rows[0]);
    });
  },

  async deleteAddress(addressId, userId) {
    const res = await query(
      'DELETE FROM addresses WHERE id = $1 AND user_id = $2 RETURNING id',
      [addressId, userId],
    );
    return res.rowCount > 0;
  },
};
