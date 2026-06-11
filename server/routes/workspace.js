import express from 'express';
import {
  createWorkspace,
  getWorkspaces,
  getWorkspace,
  generateInvite,
  joinWorkspace,
  updateMemberRole,
  removeMember,
    getInviteInfo 
} from '../controllers/workspaceController.js';
import auth from '../middleware/auth.js';
import requireRole from '../middleware/rbac.js';

const router = express.Router();

// All routes require login
router.use(auth);

router.post('/', createWorkspace);
router.get('/', getWorkspaces);
router.get('/:workspaceId', getWorkspace);
router.post('/:workspaceId/invite', requireRole('owner', 'admin'), generateInvite);
router.post('/join/:inviteToken', joinWorkspace);
router.patch('/:workspaceId/members/:userId/role', requireRole('owner', 'admin'), updateMemberRole);
router.delete('/:workspaceId/members/:userId', requireRole('owner', 'admin'), removeMember);
router.get('/invite-info/:inviteToken', auth, getInviteInfo);

export default router;