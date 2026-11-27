import { Skill } from '../models/Skill.js';
import { recordActivity } from '../services/activityService.js';
import { skillSchema } from '../validators/schemas.js';

export async function getPublicSkills(_req, res, next) {
  try {
    const skills = await Skill.find({ published: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();
    return res.json({ skills });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminSkills(_req, res, next) {
  try {
    const skills = await Skill.find()
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();
    return res.json({ skills });
  } catch (err) {
    return next(err);
  }
}

export async function createSkill(req, res, next) {
  try {
    const parsed = skillSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid skill data.' });
    }

    const skill = await Skill.create(parsed.data);

    await recordActivity({
      action: 'Skill added',
      entityType: 'Skill',
      entityTitle: skill.name,
      details: skill.category,
    });

    return res.status(201).json({ skill });
  } catch (err) {
    return next(err);
  }
}

export async function updateSkill(req, res, next) {
  try {
    const existing = await Skill.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Skill not found.' });
    }

    const parsed = skillSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid skill data.' });
    }

    Object.assign(existing, parsed.data);
    await existing.save();

    await recordActivity({
      action: 'Skill updated',
      entityType: 'Skill',
      entityTitle: existing.name,
      details: existing.category,
    });

    return res.json({ skill: existing });
  } catch (err) {
    return next(err);
  }
}

export async function deleteSkill(req, res, next) {
  try {
    const skill = await Skill.findByIdAndDelete(req.params.id);
    if (!skill) {
      return res.status(404).json({ error: 'Skill not found.' });
    }

    await recordActivity({
      action: 'Skill deleted',
      entityType: 'Skill',
      entityTitle: skill.name,
    });

    return res.json({ message: 'Skill deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}
