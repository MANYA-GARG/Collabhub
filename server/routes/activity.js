import express from 'express';
import { getProjectActivity } from '../controllers/activityController.js';
import auth from '../middleware/auth.js';

const router = express.Router({ mergeParams: true });

router.use(auth);

router.get('/', getProjectActivity);

export default router;