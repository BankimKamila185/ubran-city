import { Router } from 'express';
import { login, logout, me } from '../controllers/authController';
import { authMiddleware } from '../middleware/authMiddleware';
import { authLimiter } from '../middleware/rateLimiter';

const router = Router();

// Apply authLimiter only to the login endpoint to prevent brute-force
router.post('/login', authLimiter, login);
router.post('/logout', logout);
router.get('/me', authMiddleware, me as any);

export default router;
