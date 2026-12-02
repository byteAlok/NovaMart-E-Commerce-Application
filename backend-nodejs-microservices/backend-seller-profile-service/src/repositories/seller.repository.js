import { query } from '../config/sql.js';

function mapSellerRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    sellerId: row.user_id,
    email: row.email,
    storeName: row.store_name,
    storeSlug: row.store_slug,
    description: row.description || '',
    businessEmail: row.business_email,
    businessPhone: row.business_phone,
    taxId: row.tax_id || null,
    businessAddress: row.business_address,
    logoUrl: row.logo_url || null,
    logoStorageKey: row.logo_storage_key || null,
    bankInfo: {
      accountHolderName: row.bank_account_holder || null,
      bankName: row.bank_name || null,
      accountNumberMasked: row.bank_account_number_masked || null,
      routingCode: row.bank_routing_code || null,
    },
    verificationStatus: row.verification_status,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

export const sellerRepository = {
  async findByUserId(userId) {
    const res = await query(
      `SELECT id, user_id, email, store_name, store_slug, description,
              business_email, business_phone, tax_id, business_address,
              logo_url, logo_storage_key, bank_account_holder, bank_name,
              bank_account_number_masked, bank_routing_code, verification_status,
              created_at, updated_at
       FROM sellers
       WHERE user_id = $1
       LIMIT 1`,
      [userId],
    );
    return mapSellerRow(res.rows[0]);
  },

  async findPublicBySellerId(sellerId) {
    const res = await query(
      `SELECT id, user_id, email, store_name, store_slug, description,
              business_email, business_phone, tax_id, business_address,
              logo_url, logo_storage_key, bank_account_holder, bank_name,
              bank_account_number_masked, bank_routing_code, verification_status,
              created_at, updated_at
       FROM sellers
       WHERE user_id = $1 OR id = $1
       LIMIT 1`,
      [sellerId],
    );
    return mapSellerRow(res.rows[0]);
  },

  async upsertSeller({
    id,
    userId,
    email,
    storeName,
    storeSlug,
    description,
    businessEmail,
    businessPhone,
    taxId,
    businessAddress,
    bankAccountHolder,
    bankName,
    bankAccountNumberMasked,
    bankRoutingCode,
  }) {
    const res = await query(
      `INSERT INTO sellers (
         id, user_id, email, store_name, store_slug, description,
         business_email, business_phone, tax_id, business_address,
         bank_account_holder, bank_name, bank_account_number_masked, bank_routing_code
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       ON CONFLICT (user_id)
       DO UPDATE SET
         email = EXCLUDED.email,
         store_name = EXCLUDED.store_name,
         store_slug = EXCLUDED.store_slug,
         description = EXCLUDED.description,
         business_email = EXCLUDED.business_email,
         business_phone = EXCLUDED.business_phone,
         tax_id = COALESCE(EXCLUDED.tax_id, sellers.tax_id),
         business_address = EXCLUDED.business_address,
         bank_account_holder = COALESCE(EXCLUDED.bank_account_holder, sellers.bank_account_holder),
         bank_name = COALESCE(EXCLUDED.bank_name, sellers.bank_name),
         bank_account_number_masked = COALESCE(EXCLUDED.bank_account_number_masked, sellers.bank_account_number_masked),
         bank_routing_code = COALESCE(EXCLUDED.bank_routing_code, sellers.bank_routing_code),
         updated_at = NOW()
       RETURNING id, user_id, email, store_name, store_slug, description,
                 business_email, business_phone, tax_id, business_address,
                 logo_url, logo_storage_key, bank_account_holder, bank_name,
                 bank_account_number_masked, bank_routing_code, verification_status,
                 created_at, updated_at`,
      [
        id,
        userId,
        email,
        storeName,
        storeSlug,
        description ?? '',
        businessEmail,
        businessPhone,
        taxId ?? null,
        businessAddress,
        bankAccountHolder ?? null,
        bankName ?? null,
        bankAccountNumberMasked ?? null,
        bankRoutingCode ?? null,
      ],
    );
    return mapSellerRow(res.rows[0]);
  },

  async updateLogo({ userId, logoUrl, logoStorageKey }) {
    const res = await query(
      `UPDATE sellers
       SET logo_url = $2,
           logo_storage_key = $3,
           updated_at = NOW()
       WHERE user_id = $1
       RETURNING id, user_id, email, store_name, store_slug, description,
                 business_email, business_phone, tax_id, business_address,
                 logo_url, logo_storage_key, bank_account_holder, bank_name,
                 bank_account_number_masked, bank_routing_code, verification_status,
                 created_at, updated_at`,
      [userId, logoUrl, logoStorageKey],
    );
    return mapSellerRow(res.rows[0]);
  },
};
