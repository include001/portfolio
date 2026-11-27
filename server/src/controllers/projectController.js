import { Project } from '../models/Project.js';
import { recordActivity } from '../services/activityService.js';
import { deleteStoredAsset } from '../services/mediaService.js';
import { projectSchema } from '../validators/schemas.js';

function slugify(text) {
  return String(text || 'project')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'project';
}

async function generateUniqueSlug(title, excludeId = null) {
  const base = slugify(title);
  let candidate = base;
  let counter = 2;

  while (true) {
    const existing = await Project.findOne({ slug: candidate }).select('_id');
    if (!existing || (excludeId && existing._id.toString() === excludeId.toString())) {
      return candidate;
    }
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

export async function getPublicProjects(_req, res, next) {
  try {
    const projects = await Project.find({ published: true })
      .sort({ featured: -1, displayOrder: 1, createdAt: -1 })
      .lean();
    return res.json({ projects });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminProjects(_req, res, next) {
  try {
    const projects = await Project.find()
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();
    return res.json({ projects });
  } catch (err) {
    return next(err);
  }
}

export async function createProject(req, res, next) {
  try {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project data.' });
    }

    const data = parsed.data;
    const slug = await generateUniqueSlug(data.title);

    const project = await Project.create({
      ...data,
      slug,
    });

    await recordActivity({
      action: 'Project added',
      entityType: 'Project',
      entityTitle: project.title,
      details: project.published ? 'Published' : 'Saved as draft',
    });

    return res.status(201).json({ project });
  } catch (err) {
    return next(err);
  }
}

export async function updateProject(req, res, next) {
  try {
    const existing = await Project.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project data.' });
    }

    const data = parsed.data;
    const slug =
      data.title !== existing.title
        ? await generateUniqueSlug(data.title, existing._id)
        : existing.slug;

    // Delete replaced thumbnail if changed
    if (
      existing.thumbnailPublicId &&
      existing.thumbnailPublicId !== data.thumbnailPublicId
    ) {
      await deleteStoredAsset(existing.thumbnailPublicId, existing.thumbnailUrl);
    }

    // Delete removed screenshots
    const nextPublicIds = new Set(
      (data.screenshots || []).map((s) => s.publicId).filter(Boolean)
    );
    for (const oldShot of existing.screenshots || []) {
      if (oldShot.publicId && !nextPublicIds.has(oldShot.publicId)) {
        await deleteStoredAsset(oldShot.publicId, oldShot.url);
      }
    }

    Object.assign(existing, data, { slug });
    await existing.save();

    await recordActivity({
      action: 'Project updated',
      entityType: 'Project',
      entityTitle: existing.title,
      details: existing.published ? `Status: ${existing.status}` : 'Unpublished (Draft)',
    });

    return res.json({ project: existing });
  } catch (err) {
    return next(err);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    if (project.thumbnailPublicId || project.thumbnailUrl?.startsWith('/uploads/')) {
      await deleteStoredAsset(project.thumbnailPublicId, project.thumbnailUrl);
    }
    for (const shot of project.screenshots || []) {
      await deleteStoredAsset(shot.publicId, shot.url);
    }

    await recordActivity({
      action: 'Project deleted',
      entityType: 'Project',
      entityTitle: project.title,
    });

    return res.json({ message: 'Project deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}
