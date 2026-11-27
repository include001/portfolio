import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';
import {
  clearAuthCookies,
  CSRF_COOKIE_NAME,
  generateCsrfToken,
  setAuthCookies,
  signAdminToken,
} from '../middleware/auth.js';
import { env } from '../config/env.js';
import { recordActivity } from '../services/activityService.js';
import { changePasswordSchema, loginSchema } from '../validators/schemas.js';

export async function loginAdmin(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid credentials.' });
    }

    const { email, password } = parsed.data;
    const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+passwordHash');

    if (!admin) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const validPassword = await bcrypt.compare(password, admin.passwordHash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signAdminToken(admin);
    const csrfToken = setAuthCookies(res, token);

    await recordActivity({
      action: 'Admin logged in',
      entityType: 'Auth',
      entityTitle: admin.email,
    });

    return res.json({
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        lastLoginAt: admin.lastLoginAt,
      },
      csrfToken,
    });
  } catch (err) {
    return next(err);
  }
}

export async function logoutAdmin(req, res) {
  clearAuthCookies(res);
  if (req.admin) {
    await recordActivity({
      action: 'Admin logged out',
      entityType: 'Auth',
      entityTitle: req.admin.email,
    });
  }
  return res.json({ message: 'Logged out successfully.' });
}

export async function getCurrentAdmin(req, res) {
  let csrfToken = req.cookies?.[CSRF_COOKIE_NAME];
  if (!csrfToken) {
    csrfToken = generateCsrfToken();
    res.cookie(CSRF_COOKIE_NAME, csrfToken, {
      sameSite: env.isProduction ? 'none' : 'lax',
      secure: env.isProduction,
      httpOnly: false,
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }

  return res.json({
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      lastLoginAt: req.admin.lastLoginAt,
    },
    csrfToken,
  });
}

export async function changeAdminPassword(req, res, next) {
  try {
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid password input.' });
    }

    const admin = await Admin.findById(req.admin._id).select('+passwordHash');
    if (!admin) {
      return res.status(404).json({ error: 'Admin account not found.' });
    }

    const matches = await bcrypt.compare(parsed.data.currentPassword, admin.passwordHash);
    if (!matches) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    admin.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    await admin.save();

    await recordActivity({
      action: 'Admin password updated',
      entityType: 'Auth',
      entityTitle: admin.email,
    });

    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    return next(err);
  }
}
