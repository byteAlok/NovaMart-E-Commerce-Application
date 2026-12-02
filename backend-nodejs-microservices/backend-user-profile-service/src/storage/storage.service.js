import { env } from '../config/env.js';
import { localProvider } from './local.provider.js';
import { s3Provider } from './s3.provider.js';

/**
 * Selects the active storage provider lazily based on STORAGE_PROVIDER.
 */
function getActiveProvider() {
  if (env.storage.provider === 's3') {
    return s3Provider;
  }
  return localProvider;
}

export const storageService = {
  getProviderName() {
    return getActiveProvider().name;
  },

  async uploadFile(params) {
    const provider = getActiveProvider();
    return provider.uploadFile(params);
  },

  async deleteFile(storageKey) {
    const provider = getActiveProvider();
    return provider.deleteFile(storageKey);
  },
};
