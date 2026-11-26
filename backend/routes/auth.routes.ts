import { Router } from 'express';
import {
  get_current_user,
  login_user,
  logout_user,
  register_user,
} from '../controller/auth.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/register', register_user);
router.post('/login', login_user);
router.post('/logout', logout_user);
router.get('/me', authMiddleware, get_current_user);

export default router;
