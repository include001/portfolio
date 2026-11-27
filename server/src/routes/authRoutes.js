import { Router } from 'express';
import {
  changeAdminPassword,
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
} from '../controllers/authController.js';
import { protectAdmin } from '../middleware/auth.js';
import { verifyCsrf } from '../middleware/csrf.js';
import { loginLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.post('/login', loginLimiter, loginAdmin);
router.post('/logout', protectAdmin, verifyCsrf, logoutAdmin);
router.get('/me', protectAdmin, getCurrentAdmin);
router.put('/password', protectAdmin, verifyCsrf, changeAdminPassword);

export default router;
