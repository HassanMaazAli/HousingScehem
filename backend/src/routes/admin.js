import { Router } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { getUsers, addUser, removeUser } from '../controllers/adminUser.controller.js';

const router = Router();

router.use(requireAdmin);

router.get('/users', getUsers);
router.post('/users', addUser);
router.delete('/users/:id', removeUser);

export default router;