import Project from '../models/Project.js';
import Workspace from '../models/Workspace.js';

// CREATE PROJECT
export const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    const { workspaceId } = req.params;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found' });
    }

    // Check if user is a member
    const isMember = workspace.members.some(
      m => m.user.toString() === req.user._id.toString()
    );
    if (!isMember) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const project = await Project.create({
      name,
      description,
      workspace: workspaceId,
      createdBy: req.user._id,
      columns: [
        { name: 'To Do', order: 0, color: '#6366f1' },
        { name: 'In Progress', order: 1, color: '#f59e0b' },
        { name: 'Review', order: 2, color: '#8b5cf6' },
        { name: 'Done', order: 3, color: '#10b981' }
      ]
    });

    res.status(201).json({ project });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET ALL PROJECTS IN WORKSPACE
export const getProjects = async (req, res) => {
  try {
    const { workspaceId } = req.params;

    const projects = await Project.find({ workspace: workspaceId })
      .populate('createdBy', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json({ projects });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET SINGLE PROJECT
export const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId)
      .populate('createdBy', 'name email avatar');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({ project });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// UPDATE PROJECT
export const updateProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    const project = await Project.findByIdAndUpdate(
      req.params.projectId,
      { name, description },
      { new: true }
    );

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({ project });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE PROJECT
export const deleteProject = async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.projectId);
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ADD CUSTOM COLUMN
export const addColumn = async (req, res) => {
  try {
    const { name, color } = req.body;

    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const newOrder = project.columns.length;
    project.columns.push({ name, color: color || '#6366f1', order: newOrder });
    await project.save();

    res.json({ project });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE COLUMN
export const deleteColumn = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    project.columns = project.columns.filter(
      col => col._id.toString() !== req.params.columnId
    );
    await project.save();

    res.json({ project });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};