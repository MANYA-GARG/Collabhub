import express from 'express';
import {
  createTask,
  getTasks,
  getTask,
  updateTask,
  moveTask,
  deleteTask,
  addComment,
  toggleChecklist,
  searchTasks
} from '../controllers/taskController.js';
import auth from '../middleware/auth.js';

const router = express.Router({ mergeParams: true });

router.use(auth);

router.post('/', createTask);
router.get('/', getTasks);
router.get('/:taskId', getTask);
router.get('/search', searchTasks);
router.patch('/:taskId', updateTask);
router.patch('/:taskId/move', moveTask);
router.delete('/:taskId', deleteTask);
router.post('/:taskId/comments', addComment);
router.patch('/:taskId/checklist/:itemId', toggleChecklist);

export default router;