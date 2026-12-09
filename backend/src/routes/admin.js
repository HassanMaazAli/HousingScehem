import { Router } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { getUsers, addUser, removeUser } from '../controllers/adminUser.controller.js';
import { getProperties , removeProperty} from '../controllers/adminProperty.controller.js';

const router = Router();

router.use(requireAdmin);

router.get('/users', getUsers);
router.post('/users', addUser);
router.delete('/users/:id', removeUser);

router.get('/properties', getProperties);
router.delete('/properties/:id', removeProperty);

export default router;