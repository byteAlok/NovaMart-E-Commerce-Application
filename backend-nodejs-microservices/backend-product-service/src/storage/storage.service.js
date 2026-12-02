import { env } from '../config/env.js';
import { localProvider } from './local.provider.js';
import { s3Provider } from './s3.provider.js';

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
    return getActiveProvider().uploadFile(params);
  },

  async deleteFile(storageKey) {
    return getActiveProvider().deleteFile(storageKey);
  },
};
