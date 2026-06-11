import express from 'express';
import {
  getNotifications,
  markAllRead,
  markOneRead
} from '../controllers/notificationController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.use(auth);

router.get('/', getNotifications);
router.patch('/read-all', markAllRead);
router.patch('/:id/read', markOneRead);

export default router;