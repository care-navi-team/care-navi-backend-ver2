import { Router } from 'express';
import { register, login, getProfile } from '@/controllers/authController';
import { authenticateToken } from '@/middlewares/auth';

const router = Router();

// POST /api/auth/register
router.post('/register', register);

// POST /api/auth/login
router.post('/login', login);

// GET /api/auth/me
router.get('/me', authenticateToken, getProfile);

export default router;