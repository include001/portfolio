export function errorHandler(err, _req, res, _next) {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Uploaded file exceeds the maximum allowed size limit.' });
  }

  if (err?.name === 'MulterError' || err?.message?.includes('Unsupported file type')) {
    return res.status(400).json({ error: err.message });
  }

  if (err?.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid resource identifier.' });
  }

  if (err?.code === 11000) {
    return res.status(409).json({ error: 'A record with that unique value already exists.' });
  }

  const status = err.statusCode || 500;
  const message = status >= 500 ? 'Internal server error.' : err.message;
  return res.status(status).json({ error: message });
}
