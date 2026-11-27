import { Profile } from '../models/Profile.js';
import { recordActivity } from '../services/activityService.js';
import { deleteStoredAsset } from '../services/mediaService.js';
import { profileUpdateSchema } from '../validators/schemas.js';

export async function getPublicProfile(_req, res, next) {
  try {
    const profile = await Profile.findOne({ singletonKey: 'primary' }).lean();
    return res.json({ profile });
  } catch (err) {
    return next(err);
  }
}

export async function updateAdminProfile(req, res, next) {
  try {
    const parsed = profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Invalid profile data.' });
    }

    const data = parsed.data;
    const existing = await Profile.findOne({ singletonKey: 'primary' });

    if (!existing) {
      const created = await Profile.create({ singletonKey: 'primary', ...data });
      return res.json({ profile: created });
    }

    if (existing.photoPublicId && existing.photoPublicId !== data.photoPublicId) {
      await deleteStoredAsset(existing.photoPublicId, existing.photoUrl);
    }

    // Keep About photo synced if user uploads a new profile photo unless custom overridden
    const nextAboutPhoto =
      data.photoUrl !== existing.photoUrl
        ? data.photoUrl
        : data.aboutPhotoUrl || existing.aboutPhotoUrl;

    Object.assign(existing, data, { aboutPhotoUrl: nextAboutPhoto });
    await existing.save();

    await recordActivity({
      action: 'Profile edited',
      entityType: 'Profile',
      entityTitle: existing.name,
    });

    return res.json({ profile: existing });
  } catch (err) {
    return next(err);
  }
}
