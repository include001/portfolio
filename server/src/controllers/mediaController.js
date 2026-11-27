import { CERT_MIME_TYPES, IMAGE_MIME_TYPES } from '../middleware/upload.js';
import { uploadBufferAsset } from '../services/mediaService.js';

export async function uploadSingleImage(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided.' });
    }

    const folder = req.body?.folder || 'images';
    const asset = await uploadBufferAsset(req.file, folder, IMAGE_MIME_TYPES);
    return res.status(201).json({ asset });
  } catch (err) {
    if (err.message?.includes('do not match')) {
      return res.status(400).json({ error: err.message });
    }
    return next(err);
  }
}

export async function uploadMultipleImages(req, res, next) {
  try {
    const files = req.files || [];
    if (!files.length) {
      return res.status(400).json({ error: 'No image files provided.' });
    }

    const folder = req.body?.folder || 'projects';
    const assets = await Promise.all(
      files.map((file) => uploadBufferAsset(file, folder, IMAGE_MIME_TYPES))
    );

    return res.status(201).json({ assets });
  } catch (err) {
    if (err.message?.includes('do not match')) {
      return res.status(400).json({ error: err.message });
    }
    return next(err);
  }
}

export async function uploadCertificateMedia(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No certificate file provided.' });
    }

    const asset = await uploadBufferAsset(req.file, 'certificates', CERT_MIME_TYPES);
    return res.status(201).json({ asset });
  } catch (err) {
    if (err.message?.includes('do not match')) {
      return res.status(400).json({ error: err.message });
    }
    return next(err);
  }
}
