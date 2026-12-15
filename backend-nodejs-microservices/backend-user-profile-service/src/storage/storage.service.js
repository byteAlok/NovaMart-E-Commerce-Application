import { env } from '../config/env.js';
import { localProvider } from './local.provider.js';
import { s3Provider } from './s3.provider.js';
import { blobProvider } from './blob.provider.js';
import { gcsProvider } from './gcs.provider.js';

function getActiveProvider() {
  if (env.storage.provider === 's3') {
    return s3Provider;
  }
  if (env.storage.provider === 'blob') {
    return blobProvider;
  }
  if (env.storage.provider === 'gcs') {
    return gcsProvider;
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
