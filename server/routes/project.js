import express from 'express';
import {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  addColumn,
  deleteColumn
} from '../controllers/projectController.js';
import auth from '../middleware/auth.js';

const router = express.Router({ mergeParams: true });

router.use(auth);

router.post('/', createProject);
router.get('/', getProjects);
router.get('/:projectId', getProject);
router.patch('/:projectId', updateProject);
router.delete('/:projectId', deleteProject);
router.post('/:projectId/columns', addColumn);
router.delete('/:projectId/columns/:columnId', deleteColumn);

export default router;