import { env } from '../config/env.js';

let storageClientInstance = null;
let storageModule = null;

async function getStorageClient() {
  const config = env.storage.gcs;

  if (!config.bucket) {
    throw new Error(
      'GCP_STORAGE_BUCKET is required when STORAGE_PROVIDER=gcs',
    );
  }

  if (!storageModule) {
    try {
      storageModule = await import('@google-cloud/storage');
    } catch {
      throw new Error(
        'Google Cloud Storage SDK is not installed. Run: npm install @google-cloud/storage',
      );
    }
  }

  if (!storageClientInstance) {
    const { Storage } = storageModule;
    const clientConfig = {};

    if (config.projectId) {
      clientConfig.projectId = config.projectId;
    }

    if (config.serviceAccountJson) {
      try {
        clientConfig.credentials = JSON.parse(config.serviceAccountJson);
      } catch {
        throw new Error(
          'GCP_SERVICE_ACCOUNT_JSON must contain valid JSON',
        );
      }
    }

    // Uses Application Default Credentials when JSON is not provided.
    storageClientInstance = new Storage(clientConfig);
  }

  return storageClientInstance;
}

function safeSegment(segment) {
  return String(segment).replace(/[^a-zA-Z0-9._-]/g, '_');
}

export const gcsProvider = {
  name: 'gcs',

  async uploadFile({ buffer, folder = 'products', fileName, mimeType }) {
    if (!buffer || !fileName) {
      throw new Error('File buffer and fileName are required');
    }

    const client = await getStorageClient();
    const config = env.storage.gcs;

    const safeFolder = safeSegment(folder);
    const safeName = safeSegment(fileName);
    const key = `${safeFolder}/${safeName}`;

    const bucket = client.bucket(config.bucket);
    const file = bucket.file(key);

    await file.save(buffer, {
      resumable: false,
      metadata: {
        contentType: mimeType || 'application/octet-stream',
      },
    });

    const baseUrl =
      config.publicUrl ||
      `https://storage.googleapis.com/${config.bucket}`;

    const encodedKey = key
      .split('/')
      .map(encodeURIComponent)
      .join('/');

    return {
      key,
      url: `${baseUrl.replace(/\/+$/, '')}/${encodedKey}`,
      provider: 'gcs',
    };
  },

  async deleteFile(storageKey) {
    if (!storageKey) return;

    const client = await getStorageClient();
    const config = env.storage.gcs;

    const bucket = client.bucket(config.bucket);
    const file = bucket.file(storageKey);

    await file.delete({ ignoreNotFound: true });
  },
};