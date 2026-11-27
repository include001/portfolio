import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';

export const AUTH_COOKIE_NAME = 'portfolio_admin_token';
export const CSRF_COOKIE_NAME = 'portfolio_csrf_token';

export function signAdminToken(admin) {
  return jwt.sign(
    { sub: admin._id.toString(), role: admin.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function generateCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

function cookieBaseOptions() {
  return {
    sameSite: env.isProduction ? 'none' : 'lax',
    secure: env.isProduction,
    path: '/',
  };
}

export function setAuthCookies(res, token) {
  const maxAgeMs = 7 * 24 * 60 * 60 * 1000;
  const csrfToken = generateCsrfToken();

  res.cookie(AUTH_COOKIE_NAME, token, {
    ...cookieBaseOptions(),
    httpOnly: true,
    maxAge: maxAgeMs,
  });

  // Double-submit CSRF cookie (readable by frontend JS so it can echo X-CSRF-Token)
  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    ...cookieBaseOptions(),
    httpOnly: false,
    maxAge: maxAgeMs,
  });

  return csrfToken;
}

export function clearAuthCookies(res) {
  res.clearCookie(AUTH_COOKIE_NAME, { ...cookieBaseOptions(), httpOnly: true });
  res.clearCookie(CSRF_COOKIE_NAME, { ...cookieBaseOptions(), httpOnly: false });
}

export async function protectAdmin(req, res, next) {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const admin = await Admin.findById(decoded.sub).select('-passwordHash');
    if (!admin || admin.role !== 'admin') {
      return res.status(401).json({ error: 'Invalid or expired admin session.' });
    }

    req.admin = admin;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}
