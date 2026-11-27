import { Certificate } from '../models/Certificate.js';
import { recordActivity } from '../services/activityService.js';
import { deleteStoredAsset } from '../services/mediaService.js';
import { certificateSchema } from '../validators/schemas.js';

export async function getPublicCertificates(_req, res, next) {
  try {
    const certificates = await Certificate.find({ published: true })
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();
    return res.json({ certificates });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminCertificates(_req, res, next) {
  try {
    const certificates = await Certificate.find()
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();
    return res.json({ certificates });
  } catch (err) {
    return next(err);
  }
}

export async function createCertificate(req, res, next) {
  try {
    const parsed = certificateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Invalid certificate data.' });
    }

    const certificate = await Certificate.create(parsed.data);

    await recordActivity({
      action: 'Certificate uploaded',
      entityType: 'Certificate',
      entityTitle: certificate.title,
      details: certificate.issuer,
    });

    return res.status(201).json({ certificate });
  } catch (err) {
    return next(err);
  }
}

export async function updateCertificate(req, res, next) {
  try {
    const existing = await Certificate.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Certificate not found.' });
    }

    const parsed = certificateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Invalid certificate data.' });
    }

    const data = parsed.data;
    if (existing.imagePublicId && existing.imagePublicId !== data.imagePublicId) {
      await deleteStoredAsset(existing.imagePublicId, existing.imageUrl);
    }
    if (existing.pdfPublicId && existing.pdfPublicId !== data.pdfPublicId) {
      await deleteStoredAsset(existing.pdfPublicId, existing.pdfUrl);
    }

    Object.assign(existing, data);
    await existing.save();

    await recordActivity({
      action: 'Certificate updated',
      entityType: 'Certificate',
      entityTitle: existing.title,
    });

    return res.json({ certificate: existing });
  } catch (err) {
    return next(err);
  }
}

export async function deleteCertificate(req, res, next) {
  try {
    const cert = await Certificate.findByIdAndDelete(req.params.id);
    if (!cert) {
      return res.status(404).json({ error: 'Certificate not found.' });
    }

    if (cert.imagePublicId || cert.imageUrl?.startsWith('/uploads/')) {
      await deleteStoredAsset(cert.imagePublicId, cert.imageUrl);
    }
    if (cert.pdfPublicId || cert.pdfUrl?.startsWith('/uploads/')) {
      await deleteStoredAsset(cert.pdfPublicId, cert.pdfUrl);
    }

    await recordActivity({
      action: 'Certificate deleted',
      entityType: 'Certificate',
      entityTitle: cert.title,
    });

    return res.json({ message: 'Certificate deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}
