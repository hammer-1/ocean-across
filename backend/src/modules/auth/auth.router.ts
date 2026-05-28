import { Router } from 'express';
import { AuthController } from './auth.controller';
import { authenticate } from '../../middleware/auth';

const router = Router();

// POST /api/auth/register/
router.post('/register/', AuthController.register);

// POST /api/auth/login/
router.post('/login/', AuthController.login);

// GET /api/auth/me/
router.get('/me/', authenticate, AuthController.me);

// PATCH /api/auth/profile/
router.patch('/profile/', authenticate, AuthController.updateProfile);

// POST /api/auth/role/
router.post('/role/', authenticate, AuthController.setRole);

// POST /api/auth/token/refresh/
router.post('/token/refresh/', AuthController.refreshToken);

// POST /api/auth/logout/
router.post('/logout/', AuthController.logout);

export default router;
