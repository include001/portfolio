import { Router } from 'express';
import { getPublicPortfolioBundle } from '../controllers/overviewController.js';
import { getPublicProjects } from '../controllers/projectController.js';
import { getPublicCertificates } from '../controllers/certificateController.js';
import { getPublicSkills } from '../controllers/skillController.js';
import { getPublicProfile } from '../controllers/profileController.js';
import { getPublicResume } from '../controllers/resumeController.js';
import { submitContactMessage } from '../controllers/messageController.js';
import { contactLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.get('/portfolio', getPublicPortfolioBundle);
router.get('/projects', getPublicProjects);
router.get('/certificates', getPublicCertificates);
router.get('/skills', getPublicSkills);
router.get('/profile', getPublicProfile);
router.get('/resume', getPublicResume);
router.post('/contact', contactLimiter, submitContactMessage);

export default router;
