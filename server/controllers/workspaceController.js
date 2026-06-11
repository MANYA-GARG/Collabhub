import Workspace from '../models/Workspace.js';
import Project from '../models/Project.js';
import crypto from 'crypto';

// CREATE WORKSPACE
export const createWorkspace = async (req, res) => {
  try {
    const { name, description } = req.body;

    const workspace = await Workspace.create({
      name,
      description,
      owner: req.user._id,
      members: [{
        user: req.user._id,
        role: 'owner'
      }]
    });

    res.status(201).json({ workspace });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET ALL WORKSPACES FOR USER
export const getWorkspaces = async (req, res) => {
  try {
    const workspaces = await Workspace.find({
      'members.user': req.user._id
    }).populate('owner', 'name email avatar');

    res.json({ workspaces });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET SINGLE WORKSPACE
export const getWorkspace = async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.workspaceId)
      .populate('members.user', 'name email avatar')
      .populate('owner', 'name email avatar');

    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found' });
    }

    // Check if user is a member
    const isMember = workspace.members.some(
      m => m.user._id.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ workspace });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// INVITE MEMBER (generate invite token)
export const generateInvite = async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.workspaceId);
    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found' });
    }

    // Generate random invite token
    const inviteToken = crypto.randomBytes(20).toString('hex');
    workspace.inviteToken = inviteToken;
    await workspace.save();

    const inviteLink = `${process.env.CLIENT_URL}/invite/${inviteToken}`;
    res.json({ inviteLink, inviteToken });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// JOIN WORKSPACE VIA INVITE TOKEN
export const joinWorkspace = async (req, res) => {
  try {
    const { inviteToken } = req.params;

    const workspace = await Workspace.findOne({ inviteToken });
    if (!workspace) {
      return res.status(404).json({ message: 'Invalid or expired invite link' });
    }

    // Check if already a member
    const alreadyMember = workspace.members.some(
      m => m.user.toString() === req.user._id.toString()
    );

    if (alreadyMember) {
      return res.status(400).json({ message: 'Already a member' });
    }

    workspace.members.push({
      user: req.user._id,
      role: 'member'
    });

    await workspace.save();
    res.json({ message: 'Joined workspace successfully', workspace });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// UPDATE MEMBER ROLE
export const updateMemberRole = async (req, res) => {
  try {
    const { workspaceId, userId } = req.params;
    const { role } = req.body;

    const workspace = await Workspace.findById(workspaceId);
    const member = workspace.members.find(
      m => m.user.toString() === userId
    );

    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    member.role = role;
    await workspace.save();

    res.json({ message: 'Role updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// REMOVE MEMBER
export const removeMember = async (req, res) => {
  try {
    const { workspaceId, userId } = req.params;

    const workspace = await Workspace.findById(workspaceId);
    workspace.members = workspace.members.filter(
      m => m.user.toString() !== userId
    );

    await workspace.save();
    res.json({ message: 'Member removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
// GET WORKSPACE INFO FROM INVITE TOKEN
export const getInviteInfo = async (req, res) => {
  try {
    const workspace = await Workspace.findOne({
      inviteToken: req.params.inviteToken
    }).select('name members');

    if (!workspace) {
      return res.status(404).json({ message: 'Invalid invite link' });
    }

    res.json({ workspace });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};