import { Router } from 'express';
import { getAlerts, createAlert, resolveAlert } from '../controllers/alertController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.use(authMiddleware as any);

router.get('/', getAlerts as any);
router.post('/', createAlert as any);
router.patch('/:id/resolve', resolveAlert as any);

export default router;
