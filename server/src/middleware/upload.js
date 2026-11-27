import multer from 'multer';

const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const CERT_MIME_TYPES = new Set([...IMAGE_MIME_TYPES, 'application/pdf']);
const PDF_MIME_TYPES = new Set(['application/pdf']);

export function detectMagicMime(buffer) {
  if (!buffer || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  // PDF: %PDF-
  if (buffer.subarray(0, 5).toString('ascii') === '%PDF-') {
    return 'application/pdf';
  }

  return null;
}

function createUploadMiddleware(allowedMimeTypes, maxSizeBytes) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxSizeBytes, files: 6 },
    fileFilter(_req, file, cb) {
      if (!allowedMimeTypes.has(file.mimetype)) {
        return cb(
          new Error(`Unsupported file type "${file.mimetype}". Allowed: ${[...allowedMimeTypes].join(', ')}`)
        );
      }
      return cb(null, true);
    },
  });
}

export const uploadImageMiddleware = createUploadMiddleware(IMAGE_MIME_TYPES, 5 * 1024 * 1024);
export const uploadCertificateFileMiddleware = createUploadMiddleware(CERT_MIME_TYPES, 10 * 1024 * 1024);
export const uploadPdfMiddleware = createUploadMiddleware(PDF_MIME_TYPES, 10 * 1024 * 1024);

export function validateMagicFile(file, allowedMimes) {
  const detected = detectMagicMime(file.buffer);
  if (!detected || !allowedMimes.has(detected)) {
    throw new Error('File contents do not match an allowed image or PDF format.');
  }
  return detected;
}

export { IMAGE_MIME_TYPES, CERT_MIME_TYPES, PDF_MIME_TYPES };
