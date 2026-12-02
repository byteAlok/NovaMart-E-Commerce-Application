import { env } from '../config/env.js';

let s3ClientInstance = null;
let s3Module = null;

/**
 * Lazily loads @aws-sdk/client-s3 only when STORAGE_PROVIDER=s3 is active.
 * Local development never initializes or requires AWS SDK or credentials.
 */
async function getS3Client() {
  if (!env.storage.s3.bucket) {
    throw new Error('AWS_S3_BUCKET is required when STORAGE_PROVIDER=s3');
  }

  if (!s3Module) {
    try {
      s3Module = await import('@aws-sdk/client-s3');
    } catch {
      throw new Error(
        'AWS S3 provider selected, but @aws-sdk/client-s3 is not installed. Run: npm install @aws-sdk/client-s3',
      );
    }
  }

  if (!s3ClientInstance) {
    const { S3Client } = s3Module;
    const clientConfig = { region: env.storage.s3.region };
    if (env.storage.s3.accessKeyId && env.storage.s3.secretAccessKey) {
      clientConfig.credentials = {
        accessKeyId: env.storage.s3.accessKeyId,
        secretAccessKey: env.storage.s3.secretAccessKey,
      };
    }
    s3ClientInstance = new S3Client(clientConfig);
  }

  return { client: s3ClientInstance, sdk: s3Module };
}

export const s3Provider = {
  name: 's3',

  async uploadFile({ buffer, folder = 'avatars', fileName, mimeType }) {
    const { client, sdk } = await getS3Client();
    const key = `${folder}/${fileName}`;

    await client.send(
      new sdk.PutObjectCommand({
        Bucket: env.storage.s3.bucket,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
      }),
    );

    const baseUrl =
      env.storage.s3.publicUrl ||
      `https://${env.storage.s3.bucket}.s3.${env.storage.s3.region}.amazonaws.com`;

    return {
      key,
      url: `${baseUrl}/${key}`,
      provider: 's3',
    };
  },

  async deleteFile(storageKey) {
    if (!storageKey) return;
    const { client, sdk } = await getS3Client();

    await client.send(
      new sdk.DeleteObjectCommand({
        Bucket: env.storage.s3.bucket,
        Key: storageKey,
      }),
    );
  },
};
