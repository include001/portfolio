import { ContactMessage } from '../models/ContactMessage.js';
import { recordActivity } from '../services/activityService.js';
import { contactMessageSchema } from '../validators/schemas.js';

export async function submitContactMessage(req, res, next) {
  try {
    const parsed = contactMessageSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid message.' });
    }

    const message = await ContactMessage.create(parsed.data);

    await recordActivity({
      action: 'New contact message received',
      entityType: 'Message',
      entityTitle: parsed.data.subject,
      details: `From ${parsed.data.name}`,
    });

    return res.status(201).json({
      message: 'Message received! Thank you for reaching out.',
      id: message._id,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminMessages(_req, res, next) {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean();
    return res.json({ messages });
  } catch (err) {
    return next(err);
  }
}

export async function toggleMessageRead(req, res, next) {
  try {
    const msg = await ContactMessage.findById(req.params.id);
    if (!msg) {
      return res.status(404).json({ error: 'Message not found.' });
    }

    msg.read = typeof req.body?.read === 'boolean' ? req.body.read : !msg.read;
    await msg.save();

    return res.json({ message: msg });
  } catch (err) {
    return next(err);
  }
}

export async function deleteAdminMessage(req, res, next) {
  try {
    const msg = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!msg) {
      return res.status(404).json({ error: 'Message not found.' });
    }

    await recordActivity({
      action: 'Message deleted',
      entityType: 'Message',
      entityTitle: msg.subject,
    });

    return res.json({ message: 'Message deleted.' });
  } catch (err) {
    return next(err);
  }
}
