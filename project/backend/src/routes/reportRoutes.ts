import { Router } from 'express';
import { getReport } from '../controllers/reportController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.get('/', authorize('Admin'), getReport);

export default router;
