import express from 'express';
import { getMessages, sendMessage } from '../controllers/chatController.js';
import auth from '../middleware/auth.js';

const router = express.Router({ mergeParams: true });
router.use(auth);

router.get('/', getMessages);
router.post('/', sendMessage);

export default router;