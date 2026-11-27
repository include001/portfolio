import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { validateMagicFile } from '../middleware/upload.js';

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

function sanitizeFolder(folder) {
  return String(folder || 'general')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
}

export async function uploadBufferAsset(file, folder, allowedMimes) {
  const detectedMime = validateMagicFile(file, allowedMimes);
  const safeFolder = sanitizeFolder(folder);
  const ext = MIME_TO_EXT[detectedMime] || '.bin';
  const uniqueName = `${Date.now()}-${crypto.randomUUID()}${ext}`;

  if (isCloudinaryConfigured) {
    const resourceType = detectedMime === 'application/pdf' ? 'raw' : 'image';
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `${env.cloudinary.folder}/${safeFolder}`,
          public_id: path.basename(uniqueName, ext),
          resource_type: resourceType,
          overwrite: false,
        },
        (error, uploaded) => {
          if (error) return reject(error);
          return resolve(uploaded);
        }
      );
      stream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      publicId: `${resourceType}:${result.public_id}`,
      mimeType: detectedMime,
      provider: 'cloudinary',
    };
  }

  // Validated local disk storage under server/uploads/<folder>/
  const targetDir = path.join(env.uploadsDir, safeFolder);
  await fs.mkdir(targetDir, { recursive: true });
  const targetPath = path.join(targetDir, uniqueName);
  await fs.writeFile(targetPath, file.buffer);

  return {
    url: `/uploads/${safeFolder}/${uniqueName}`,
    publicId: `local:${safeFolder}/${uniqueName}`,
    mimeType: detectedMime,
    provider: 'local',
  };
}

export async function deleteStoredAsset(publicId, url) {
  try {
    if (publicId && publicId.startsWith('local:')) {
      const rel = publicId.slice('local:'.length);
      const fullPath = path.resolve(env.uploadsDir, rel);
      // Prevent directory traversal outside uploadsDir
      if (fullPath.startsWith(env.uploadsDir + path.sep)) {
        await fs.unlink(fullPath).catch(() => {});
      }
      return;
    }

    if (url && url.startsWith('/uploads/')) {
      const rel = url.slice('/uploads/'.length);
      const fullPath = path.resolve(env.uploadsDir, rel);
      if (fullPath.startsWith(env.uploadsDir + path.sep)) {
        await fs.unlink(fullPath).catch(() => {});
      }
      return;
    }

    if (publicId && isCloudinaryConfigured) {
      const [resourceType, ...rest] = publicId.includes(':')
        ? publicId.split(':')
        : ['image', publicId];
      const actualId = rest.join(':');
      if (actualId) {
        await cloudinary.uploader.destroy(actualId, { resource_type: resourceType });
      }
    }
  } catch {
    // Non-fatal cleanup error; never fail primary database operation
  }
}

export function getMediaProviderName() {
  return isCloudinaryConfigured ? 'Cloudinary' : 'Local Server Storage (/uploads)';
}
