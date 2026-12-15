import { query } from '../config/sql.js';

function mapSellerRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    fullName: row.full_name,
    role: row.role,
    isVerified: row.is_verified,
    isActive: row.is_active,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

export function toPublicSeller(seller) {
  if (!seller) return null;
  return {
    id: seller.id,
    email: seller.email,
    fullName: seller.fullName,
    role: seller.role,
    isVerified: seller.isVerified,
    createdAt: seller.createdAt,
  };
}

export const sellerRepository = {
  async findByEmail(email) {
    const result = await query(
      `SELECT id, email, password_hash, full_name, role, is_verified, is_active, created_at, updated_at
       FROM sellers
       WHERE LOWER(email) = LOWER($1)
       LIMIT 1`,
      [email],
    );
    return mapSellerRow(result.rows[0]);
  },

  async findById(id) {
    const result = await query(
      `SELECT id, email, password_hash, full_name, role, is_verified, is_active, created_at, updated_at
       FROM sellers
       WHERE id = $1
       LIMIT 1`,
      [id],
    );
    return mapSellerRow(result.rows[0]);
  },

  async createSeller({ id, email, passwordHash, fullName }) {
    const result = await query(
      `INSERT INTO sellers (id, email, password_hash, full_name, role, is_verified, is_active)
       VALUES ($1, LOWER($2), $3, $4, 'seller', FALSE, TRUE)
       RETURNING id, email, password_hash, full_name, role, is_verified, is_active, created_at, updated_at`,
      [id, email, passwordHash, fullName],
    );
    return mapSellerRow(result.rows[0]);
  },

  async markVerified(id) {
    const result = await query(
      `UPDATE sellers
       SET is_verified = TRUE, updated_at = NOW()
       WHERE id = $1
       RETURNING id, email, password_hash, full_name, role, is_verified, is_active, created_at, updated_at`,
      [id],
    );
    return mapSellerRow(result.rows[0]);
  },
};
