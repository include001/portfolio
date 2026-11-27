import { Router } from 'express';
import { protectAdmin } from '../middleware/auth.js';
import { verifyCsrf } from '../middleware/csrf.js';
import {
  uploadCertificateFileMiddleware,
  uploadImageMiddleware,
  uploadPdfMiddleware,
} from '../middleware/upload.js';
import { getAdminSettings, getDashboardOverview } from '../controllers/overviewController.js';
import {
  createProject,
  deleteProject,
  getAdminProjects,
  updateProject,
} from '../controllers/projectController.js';
import {
  createCertificate,
  deleteCertificate,
  getAdminCertificates,
  updateCertificate,
} from '../controllers/certificateController.js';
import {
  createSkill,
  deleteSkill,
  getAdminSkills,
  updateSkill,
} from '../controllers/skillController.js';
import { getPublicProfile, updateAdminProfile } from '../controllers/profileController.js';
import {
  deleteAdminResume,
  getPublicResume,
  uploadAdminResume,
} from '../controllers/resumeController.js';
import {
  deleteAdminMessage,
  getAdminMessages,
  toggleMessageRead,
} from '../controllers/messageController.js';
import {
  uploadCertificateMedia,
  uploadMultipleImages,
  uploadSingleImage,
} from '../controllers/mediaController.js';

const router = Router();

// All routes below require valid authenticated Admin session + CSRF on mutations
router.use(protectAdmin);
router.use(verifyCsrf);

// Overview & Settings
router.get('/overview', getDashboardOverview);
router.get('/settings', getAdminSettings);

// Projects
router.get('/projects', getAdminProjects);
router.post('/projects', createProject);
router.put('/projects/:id', updateProject);
router.delete('/projects/:id', deleteProject);

// Certificates
router.get('/certificates', getAdminCertificates);
router.post('/certificates', createCertificate);
router.put('/certificates/:id', updateCertificate);
router.delete('/certificates/:id', deleteCertificate);

// Skills
router.get('/skills', getAdminSkills);
router.post('/skills', createSkill);
router.put('/skills/:id', updateSkill);
router.delete('/skills/:id', deleteSkill);

// Profile
router.get('/profile', getPublicProfile);
router.put('/profile', updateAdminProfile);

// Resume
router.get('/resume', getPublicResume);
router.post('/resume', uploadPdfMiddleware.single('resume'), uploadAdminResume);
router.delete('/resume', deleteAdminResume);

// Contact Messages Inbox
router.get('/messages', getAdminMessages);
router.patch('/messages/:id/read', toggleMessageRead);
router.delete('/messages/:id', deleteAdminMessage);

// Centralized Media Uploads
router.post('/upload/image', uploadImageMiddleware.single('file'), uploadSingleImage);
router.post('/upload/images', uploadImageMiddleware.array('files', 6), uploadMultipleImages);
router.post(
  '/upload/certificate',
  uploadCertificateFileMiddleware.single('file'),
  uploadCertificateMedia
);

export default router;
