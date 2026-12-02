import { query } from '../config/sql.js';

function mapUserRow(row) {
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

export function toPublicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
  };
}

export const userRepository = {
  async findByEmail(email) {
    const result = await query(
      `SELECT id, email, password_hash, full_name, role, is_verified, is_active, created_at, updated_at
       FROM users
       WHERE LOWER(email) = LOWER($1)
       LIMIT 1`,
      [email],
    );
    return mapUserRow(result.rows[0]);
  },

  async findById(id) {
    const result = await query(
      `SELECT id, email, password_hash, full_name, role, is_verified, is_active, created_at, updated_at
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [id],
    );
    return mapUserRow(result.rows[0]);
  },

  async createUser({ id, email, passwordHash, fullName, role }) {
    const result = await query(
      `INSERT INTO users (id, email, password_hash, full_name, role, is_verified, is_active)
       VALUES ($1, LOWER($2), $3, $4, $5, FALSE, TRUE)
       RETURNING id, email, password_hash, full_name, role, is_verified, is_active, created_at, updated_at`,
      [id, email, passwordHash, fullName, role],
    );
    return mapUserRow(result.rows[0]);
  },

  async markVerified(id) {
    const result = await query(
      `UPDATE users
       SET is_verified = TRUE, updated_at = NOW()
       WHERE id = $1
       RETURNING id, email, password_hash, full_name, role, is_verified, is_active, created_at, updated_at`,
      [id],
    );
    return mapUserRow(result.rows[0]);
  },
};
