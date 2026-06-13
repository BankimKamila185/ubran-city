import { Router } from 'express';
import { getServices, updateServiceStatus } from '../controllers/serviceController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.use(authMiddleware as any);

router.get('/', getServices as any);
router.patch('/:id', updateServiceStatus as any);

export default router;
