import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serviceRootDir = path.resolve(__dirname, '..', '..');

function resolveUploadRoot() {
  return path.isAbsolute(env.storage.localUploadDir)
    ? env.storage.localUploadDir
    : path.join(serviceRootDir, env.storage.localUploadDir);
}

function safeSegment(segment) {
  return segment.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export const localProvider = {
  name: 'local',

  async uploadFile({ buffer, folder = 'products', fileName }) {
    const uploadRoot = resolveUploadRoot();
    const safeFolder = safeSegment(folder);
    const safeName = safeSegment(fileName);
    const targetDir = path.join(uploadRoot, safeFolder);
    const targetPath = path.join(targetDir, safeName);

    if (!targetPath.startsWith(uploadRoot)) {
      throw new Error('Invalid local storage path');
    }

    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(targetPath, buffer);

    const key = `${safeFolder}/${safeName}`;
    return {
      key,
      url: `${env.storage.localPublicBaseUrl}/${key}`,
      provider: 'local',
    };
  },

  async deleteFile(storageKey) {
    if (!storageKey) return;
    const uploadRoot = resolveUploadRoot();
    const normalized = storageKey.replace(/^\/+/, '');
    const targetPath = path.resolve(uploadRoot, normalized);

    if (!targetPath.startsWith(uploadRoot)) {
      throw new Error('Invalid local storage key');
    }

    await fs.rm(targetPath, { force: true });
  },
};
