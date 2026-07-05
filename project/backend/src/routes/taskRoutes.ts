import { Router } from 'express';
import { getTasks, getTaskById, createTask, updateTask, deleteTask } from '../controllers/taskController';
import { authenticate, authorize } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.use(authenticate);

router.get('/', getTasks);
router.get('/:id', getTaskById);
router.post('/', authorize('Admin'), upload.single('attachment'), createTask);
router.put('/:id', upload.single('attachment'), updateTask);
router.delete('/:id', authorize('Admin'), deleteTask);

export default router;
