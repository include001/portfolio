export const API_BASE = (import.meta.env.VITE_API_URL || '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api$/i, '');

let inMemoryCsrfToken = '';

export function setCsrfToken(token) {
  if (token) {
    inMemoryCsrfToken = token;
  }
}

export function clearCsrfToken() {
  inMemoryCsrfToken = '';
}

function readCookie(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1] || '') : '';
}

export function getCsrfToken() {
  return readCookie('portfolio_csrf_token') || inMemoryCsrfToken;
}

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('/uploads/') && API_BASE) {
    return `${API_BASE}${url}`;
  }
  return url;
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {}, isFormData = false } = options;

  const finalHeaders = { ...headers };
  if (!isFormData && body !== undefined && !finalHeaders['Content-Type']) {
    finalHeaders['Content-Type'] = 'application/json';
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase())) {
    const csrf = getCsrfToken();
    if (csrf) {
      finalHeaders['X-CSRF-Token'] = csrf;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    headers: finalHeaders,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    const err = new Error(data?.error || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}
