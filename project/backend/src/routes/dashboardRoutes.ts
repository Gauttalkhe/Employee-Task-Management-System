import { Router } from 'express';
import { getAdminDashboard, getEmployeeDashboard } from '../controllers/dashboardController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/admin', authorize('Admin'), getAdminDashboard);
router.get('/employee', authorize('Employee'), getEmployeeDashboard);

export default router;
