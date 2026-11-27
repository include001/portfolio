import { Project } from '../models/Project.js';
import { Certificate } from '../models/Certificate.js';
import { Skill } from '../models/Skill.js';
import { Profile } from '../models/Profile.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { getDatabaseMode } from '../config/db.js';
import { getMediaProviderName } from '../services/mediaService.js';
import { env } from '../config/env.js';

export async function getDashboardOverview(_req, res, next) {
  try {
    const [
      totalProjects,
      publishedProjects,
      draftProjects,
      totalCertificates,
      publishedCertificates,
      totalSkills,
      unreadMessages,
      totalMessages,
      profile,
      recentActivities,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ published: true }),
      Project.countDocuments({ published: false }),
      Certificate.countDocuments(),
      Certificate.countDocuments({ published: true }),
      Skill.countDocuments(),
      ContactMessage.countDocuments({ read: false }),
      ContactMessage.countDocuments(),
      Profile.findOne({ singletonKey: 'primary' }).select('updatedAt resumeUpdatedAt'),
      ActivityLog.find().sort({ createdAt: -1 }).limit(12).lean(),
    ]);

    const lastActivity = recentActivities[0]?.createdAt || profile?.updatedAt || null;

    return res.json({
      stats: {
        totalProjects,
        publishedProjects,
        draftProjects,
        totalCertificates,
        publishedCertificates,
        totalSkills,
        unreadMessages,
        totalMessages,
        lastUpdated: lastActivity,
        resumeUpdatedAt: profile?.resumeUpdatedAt || null,
      },
      recentActivities,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminSettings(req, res) {
  return res.json({
    settings: {
      adminEmail: req.admin.email,
      adminName: req.admin.name,
      environment: env.nodeEnv,
      databaseMode: getDatabaseMode(),
      mediaProvider: getMediaProviderName(),
      corsOrigins: env.corsOrigins,
      csrfProtection: 'Double-submit CSRF token + HttpOnly JWT Cookie',
      rateLimiting: 'Enabled on /api/admin/login and /api/contact',
    },
  });
}

export async function getPublicPortfolioBundle(_req, res, next) {
  try {
    const [profile, projects, certificates, skills] = await Promise.all([
      Profile.findOne({ singletonKey: 'primary' }).lean(),
      Project.find({ published: true })
        .sort({ featured: -1, displayOrder: 1, createdAt: -1 })
        .lean(),
      Certificate.find({ published: true })
        .sort({ displayOrder: 1, createdAt: -1 })
        .lean(),
      Skill.find({ published: true })
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean(),
    ]);

    return res.json({ profile, projects, certificates, skills });
  } catch (err) {
    return next(err);
  }
}
