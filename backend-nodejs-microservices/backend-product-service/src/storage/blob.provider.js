import { env } from '../config/env.js';

let blobServiceClientInstance = null;
let blobModule = null;

async function getBlobClient() {
  const config = env.storage.blob;

  if (!config.connectionString) {
    throw new Error(
      'AZURE_STORAGE_CONNECTION_STRING is required when STORAGE_PROVIDER=blob',
    );
  }

  if (!config.container) {
    throw new Error(
      'AZURE_STORAGE_CONTAINER is required when STORAGE_PROVIDER=blob',
    );
  }

  if (!blobModule) {
    try {
      blobModule = await import('@azure/storage-blob');
    } catch {
      throw new Error(
        'Azure Blob SDK is not installed. Run: npm install @azure/storage-blob',
      );
    }
  }

  if (!blobServiceClientInstance) {
    const { BlobServiceClient } = blobModule;

    blobServiceClientInstance =
      BlobServiceClient.fromConnectionString(config.connectionString);
  }

  return blobServiceClientInstance;
}

function safeSegment(segment) {
  return String(segment).replace(/[^a-zA-Z0-9._-]/g, '_');
}

export const blobProvider = {
  name: 'blob',

  async uploadFile({ buffer, folder = 'products', fileName, mimeType }) {
    if (!buffer || !fileName) {
      throw new Error('File buffer and fileName are required');
    }

    const client = await getBlobClient();
    const config = env.storage.blob;

    const containerClient = client.getContainerClient(config.container);

    const safeFolder = safeSegment(folder);
    const safeName = safeSegment(fileName);
    const blobName = `${safeFolder}/${safeName}`;

    const blockBlobClient =
      containerClient.getBlockBlobClient(blobName);

    await blockBlobClient.uploadData(buffer, {
      blobHTTPHeaders: {
        blobContentType: mimeType || 'application/octet-stream',
      },
    });

    const baseUrl = config.publicUrl || containerClient.url;

    const encodedBlobName = blobName
      .split('/')
      .map(encodeURIComponent)
      .join('/');

    return {
      key: blobName,
      url: `${baseUrl.replace(/\/+$/, '')}/${encodedBlobName}`,
      provider: 'blob',
    };
  },

  async deleteFile(storageKey) {
    if (!storageKey) return;

    const client = await getBlobClient();
    const config = env.storage.blob;

    const containerClient = client.getContainerClient(config.container);
    const blockBlobClient =
      containerClient.getBlockBlobClient(storageKey);

    await blockBlobClient.deleteIfExists();
  },
};