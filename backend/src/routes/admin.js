import { Router } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { getUsers, addUser, removeUser } from '../controllers/adminUser.controller.js';
import { getProperties, removeProperty } from '../controllers/adminProperty.controller.js';
import {
  getInquiries,
  patchInquiryStatus,
  removeInquiry,
} from '../controllers/adminInquiry.controller.js';

const router = Router();

router.use(requireAdmin);

// User management
router.get('/users', getUsers);
router.post('/users', addUser);
router.delete('/users/:id', removeUser);

// Property management
router.get('/properties', getProperties);
router.delete('/properties/:id', removeProperty);

// Inquiries & leads management
router.get('/inquiries', getInquiries);
router.patch('/inquiries/:id/status', patchInquiryStatus);
router.delete('/inquiries/:id', removeInquiry);

export default router;