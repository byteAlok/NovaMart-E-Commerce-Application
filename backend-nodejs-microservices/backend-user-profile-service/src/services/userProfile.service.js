import crypto from 'node:crypto';
import { profileRepository } from '../repositories/profile.repository.js';
import { preferenceRepository, DEFAULT_PREFERENCES } from '../repositories/preference.repository.js';
import { cacheService } from '../cache/cache.service.js';
import { storageService } from '../storage/storage.service.js';
import { AppError } from '../middlewares/error.middleware.js';

function formatProfileResponse({ userId, email, profile, preferences }) {
  return {
    userId,
    email: profile?.email || email || '',
    firstName: profile?.firstName || '',
    lastName: profile?.lastName || '',
    phone: profile?.phone || null,
    dateOfBirth: profile?.dateOfBirth || null,
    gender: profile?.gender || null,
    avatarUrl: profile?.avatarUrl || null,
    preferences: preferences || { ...DEFAULT_PREFERENCES },
    updatedAt: profile?.updatedAt || null,
  };
}

export const userProfileService = {
  async getProfile({ userId, email }) {
    const cacheKey = `user:profile:${userId}`;
    return cacheService.getOrSet(cacheKey, async () => {
      const [profile, preferences] = await Promise.all([
        profileRepository.findProfileByUserId(userId),
        preferenceRepository.findByUserId(userId),
      ]);
      return formatProfileResponse({ userId, email, profile, preferences });
    });
  },

  async updateProfile({ userId, email, payload }) {
    const profile = await profileRepository.upsertProfile({
      id: crypto.randomUUID(),
      userId,
      email,
      firstName: payload.firstName,
      lastName: payload.lastName,
      phone: payload.phone,
      dateOfBirth: payload.dateOfBirth,
      gender: payload.gender,
    });

    let preferences;
    if (payload.preferences) {
      preferences = await preferenceRepository.upsertByUserId(userId, payload.preferences);
    } else {
      preferences = await preferenceRepository.findByUserId(userId);
    }

    const formatted = formatProfileResponse({ userId, email, profile, preferences });
    await cacheService.set(`user:profile:${userId}`, formatted);
    return formatted;
  },

  async uploadProfilePhoto({ userId, email, file }) {
    const existing = await profileRepository.findProfileByUserId(userId);
    const fileName = `${userId}-${Date.now()}.${file.resolvedExtension}`;

    const uploaded = await storageService.uploadFile({
      buffer: file.buffer,
      folder: 'avatars',
      fileName,
      mimeType: file.mimetype,
    });

    await profileRepository.updateAvatar({
      id: crypto.randomUUID(),
      userId,
      email,
      avatarUrl: uploaded.url,
      avatarStorageKey: uploaded.key,
    });

    if (existing?.avatarStorageKey && existing.avatarStorageKey !== uploaded.key) {
      await storageService.deleteFile(existing.avatarStorageKey);
    }

    await cacheService.del(`user:profile:${userId}`);

    return {
      avatarUrl: uploaded.url,
      storageProvider: uploaded.provider,
    };
  },

  async listAddresses(userId) {
    return cacheService.getOrSet(`user:addresses:${userId}`, () =>
      profileRepository.findAddressesByUserId(userId),
    );
  },

  async addAddress(userId, payload) {
    const created = await profileRepository.createAddress({
      id: crypto.randomUUID(),
      userId,
      ...payload,
    });
    await cacheService.del(`user:addresses:${userId}`);
    return created;
  },

  async updateAddress(userId, addressId, payload) {
    const updated = await profileRepository.updateAddress({
      addressId,
      userId,
      ...payload,
    });
    if (!updated) {
      throw new AppError(404, 'NOT_FOUND', 'Address not found');
    }
    await cacheService.del(`user:addresses:${userId}`);
    return updated;
  },

  async setDefaultAddress(userId, addressId) {
    const updated = await profileRepository.setDefaultAddress(addressId, userId);
    if (!updated) {
      throw new AppError(404, 'NOT_FOUND', 'Address not found');
    }
    await cacheService.del(`user:addresses:${userId}`);
    return updated;
  },

  async deleteAddress(userId, addressId) {
    const deleted = await profileRepository.deleteAddress(addressId, userId);
    if (!deleted) {
      throw new AppError(404, 'NOT_FOUND', 'Address not found');
    }
    await cacheService.del(`user:addresses:${userId}`);
  },
};
