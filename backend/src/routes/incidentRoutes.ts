import { Router } from 'express';
import { getIncidents, createIncident, updateIncident, deleteIncident } from '../controllers/incidentController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.use(authMiddleware as any);

router.get('/', getIncidents as any);
router.post('/', createIncident as any);
router.patch('/:id', updateIncident as any);
router.delete('/:id', deleteIncident as any);

export default router;
