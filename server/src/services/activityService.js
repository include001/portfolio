import { ActivityLog } from '../models/ActivityLog.js';

export async function recordActivity({ action, entityType, entityTitle = '', details = '' }) {
  try {
    await ActivityLog.create({
      action,
      entityType,
      entityTitle,
      details,
    });
  } catch {
    // Do not break user operation if audit log write fails
  }
}
