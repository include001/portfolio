import { Profile } from '../models/Profile.js';
import { PDF_MIME_TYPES } from '../middleware/upload.js';
import { recordActivity } from '../services/activityService.js';
import { deleteStoredAsset, uploadBufferAsset } from '../services/mediaService.js';

export async function getPublicResume(_req, res, next) {
  try {
    const profile = await Profile.findOne({ singletonKey: 'primary' })
      .select('resumeUrl resumeFileName resumeUpdatedAt isResumePlaceholder')
      .lean();
    return res.json({ resume: profile || null });
  } catch (err) {
    return next(err);
  }
}

export async function uploadAdminResume(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please select a PDF file to upload.' });
    }

    const uploaded = await uploadBufferAsset(req.file, 'resume', PDF_MIME_TYPES);
    const profile = await Profile.findOne({ singletonKey: 'primary' });

    if (!profile) {
      return res.status(404).json({ error: 'Profile document not found.' });
    }

    if (profile.resumePublicId || profile.resumeUrl?.startsWith('/uploads/')) {
      await deleteStoredAsset(profile.resumePublicId, profile.resumeUrl);
    }

    const safeFileName =
      (req.file.originalname || 'Raj_Kumar_Verma_Resume.pdf')
        .replace(/[^a-zA-Z0-9._-]/g, '_')
        .replace(/\.pdf$/i, '') + '.pdf';

    profile.resumeUrl = uploaded.url;
    profile.resumePublicId = uploaded.publicId;
    profile.resumeFileName = safeFileName;
    profile.resumeUpdatedAt = new Date();
    profile.isResumePlaceholder = false;
    await profile.save();

    await recordActivity({
      action: 'Resume updated',
      entityType: 'Resume',
      entityTitle: safeFileName,
    });

    return res.json({
      resume: {
        resumeUrl: profile.resumeUrl,
        resumeFileName: profile.resumeFileName,
        resumeUpdatedAt: profile.resumeUpdatedAt,
        isResumePlaceholder: profile.isResumePlaceholder,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteAdminResume(_req, res, next) {
  try {
    const profile = await Profile.findOne({ singletonKey: 'primary' });
    if (!profile) {
      return res.status(404).json({ error: 'Profile document not found.' });
    }

    if (profile.resumePublicId || profile.resumeUrl?.startsWith('/uploads/')) {
      await deleteStoredAsset(profile.resumePublicId, profile.resumeUrl);
    }

    profile.resumeUrl = '/assets/resume/Raj_Kumar_Verma_Resume.pdf';
    profile.resumePublicId = null;
    profile.resumeFileName = 'Raj_Kumar_Verma_Resume.pdf';
    profile.resumeUpdatedAt = new Date();
    profile.isResumePlaceholder = true;
    await profile.save();

    await recordActivity({
      action: 'Resume reset to default placeholder',
      entityType: 'Resume',
      entityTitle: profile.resumeFileName,
    });

    return res.json({
      resume: {
        resumeUrl: profile.resumeUrl,
        resumeFileName: profile.resumeFileName,
        resumeUpdatedAt: profile.resumeUpdatedAt,
        isResumePlaceholder: profile.isResumePlaceholder,
      },
    });
  } catch (err) {
    return next(err);
  }
}
