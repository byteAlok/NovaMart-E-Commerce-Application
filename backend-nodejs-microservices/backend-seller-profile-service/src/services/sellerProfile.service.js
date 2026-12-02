import crypto from 'node:crypto';
import { sellerRepository } from '../repositories/seller.repository.js';
import {
  storeSettingsRepository,
  DEFAULT_STORE_SETTINGS,
} from '../repositories/storeSettings.repository.js';
import { cacheService } from '../cache/cache.service.js';
import { storageService } from '../storage/storage.service.js';
import { AppError } from '../middlewares/error.middleware.js';

function slugifyStoreName(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function maskBankAccountNumber(accountNumber) {
  if (!accountNumber) return null;
  const digits = String(accountNumber).replace(/\s+/g, '');
  if (digits.length <= 4) return `****${digits}`;
  return `****${digits.slice(-4)}`;
}

function toPrivateSellerDto(seller, storeSettings) {
  return {
    sellerId: seller.sellerId,
    email: seller.email,
    storeName: seller.storeName,
    storeSlug: seller.storeSlug,
    description: seller.description,
    businessEmail: seller.businessEmail,
    businessPhone: seller.businessPhone,
    taxId: seller.taxId,
    businessAddress: seller.businessAddress,
    logoUrl: seller.logoUrl,
    verificationStatus: seller.verificationStatus,
    bankInfo: seller.bankInfo,
    storeSettings: storeSettings || { ...DEFAULT_STORE_SETTINGS },
    updatedAt: seller.updatedAt,
  };
}

function toPublicStoreDto(seller, storeSettings) {
  return {
    sellerId: seller.sellerId,
    storeName: seller.storeName,
    storeSlug: seller.storeSlug,
    description: seller.description,
    businessEmail: seller.businessEmail,
    logoUrl: seller.logoUrl,
    verificationStatus: seller.verificationStatus,
    storeSettings: storeSettings || { ...DEFAULT_STORE_SETTINGS },
  };
}

export const sellerProfileService = {
  async getOwnProfile(userId) {
    const cacheKey = `seller:profile:${userId}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    const seller = await sellerRepository.findByUserId(userId);
    if (!seller) {
      throw new AppError(404, 'NOT_FOUND', 'Seller profile not found. Please complete store setup.');
    }

    const storeSettings = await storeSettingsRepository.findBySellerId(userId);
    const dto = toPrivateSellerDto(seller, storeSettings);
    await cacheService.set(cacheKey, dto);
    return dto;
  },

  async upsertOwnProfile({ userId, email, payload }) {
    const resolvedSlug = payload.storeSlug
      ? slugifyStoreName(payload.storeSlug)
      : slugifyStoreName(payload.storeName);

    if (!resolvedSlug) {
      throw new AppError(400, 'VALIDATION_ERROR', 'A valid storeName or storeSlug is required', [
        { field: 'storeSlug', message: 'Unable to derive a valid store slug' },
      ]);
    }

    const bankInfo = payload.bankInfo || {};
    const seller = await sellerRepository.upsertSeller({
      id: crypto.randomUUID(),
      userId,
      email,
      storeName: payload.storeName,
      storeSlug: resolvedSlug,
      description: payload.description ?? '',
      businessEmail: payload.businessEmail,
      businessPhone: payload.businessPhone,
      taxId: payload.taxId,
      businessAddress: payload.businessAddress,
      bankAccountHolder: bankInfo.accountHolderName,
      bankName: bankInfo.bankName,
      bankAccountNumberMasked: maskBankAccountNumber(bankInfo.accountNumber),
      bankRoutingCode: bankInfo.routingCode,
    });

    const storeSettings = payload.storeSettings
      ? await storeSettingsRepository.upsertBySellerId(userId, payload.storeSettings)
      : await storeSettingsRepository.findBySellerId(userId);

    const privateDto = toPrivateSellerDto(seller, storeSettings);
    const publicDto = toPublicStoreDto(seller, storeSettings);

    await Promise.all([
      cacheService.set(`seller:profile:${userId}`, privateDto),
      cacheService.set(`seller:store:${userId}`, publicDto),
    ]);

    return privateDto;
  },

  async uploadLogo({ userId, file }) {
    const existing = await sellerRepository.findByUserId(userId);
    if (!existing) {
      throw new AppError(
        404,
        'NOT_FOUND',
        'Seller profile must be created before uploading a store logo',
      );
    }

    const fileName = `${userId}-${Date.now()}.${file.resolvedExtension}`;
    const uploaded = await storageService.uploadFile({
      buffer: file.buffer,
      folder: 'logos',
      fileName,
      mimeType: file.mimetype,
    });

    await sellerRepository.updateLogo({
      userId,
      logoUrl: uploaded.url,
      logoStorageKey: uploaded.key,
    });

    if (existing.logoStorageKey && existing.logoStorageKey !== uploaded.key) {
      await storageService.deleteFile(existing.logoStorageKey);
    }

    await Promise.all([
      cacheService.del(`seller:profile:${userId}`),
      cacheService.del(`seller:store:${userId}`),
    ]);

    return {
      logoUrl: uploaded.url,
      storageProvider: uploaded.provider,
    };
  },

  async getPublicStore(sellerId) {
    const cacheKey = `seller:store:${sellerId}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    const seller = await sellerRepository.findPublicBySellerId(sellerId);
    if (!seller) {
      throw new AppError(404, 'NOT_FOUND', 'Seller storefront not found');
    }

    const storeSettings = await storeSettingsRepository.findBySellerId(seller.sellerId);
    const dto = toPublicStoreDto(seller, storeSettings);
    await cacheService.set(cacheKey, dto);
    return dto;
  },
};
