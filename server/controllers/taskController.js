import Task from '../models/Task.js';
import Project from '../models/Project.js';
import { io } from '../index.js';
import ActivityLog from '../models/ActivityLog.js';
import Notification from '../models/Notification.js';
// import Project from '../models/Project.js';
import Workspace from '../models/Workspace.js';
import { sendEmail, taskAssignedEmail } from '../utils/email.js';
import User from '../models/User.js';

// CREATE TASK
export const createTask = async (req, res) => {
  try {
    const { title, description, columnId, priority, dueDate, assignees } = req.body;
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const lastTask = await Task.findOne({ project: projectId, columnId })
      .sort({ order: -1 });
    const order = lastTask ? lastTask.order + 1 : 0;

    const task = await Task.create({
      title,
      description,
      project: projectId,
      columnId,
      priority: priority || 'medium',
      dueDate,
      assignees: assignees || [],
      order,
      createdBy: req.user._id
    });

    await task.populate('assignees', 'name email avatar');
    await task.populate('createdBy', 'name email avatar');

    // Send notifications to assignees
    if (assignees && assignees.length > 0) {
      for (const assigneeId of assignees) {
        if (assigneeId.toString() !== req.user._id.toString()) {
          const assignee = await User.findById(assigneeId);
          if (assignee) {
            // In-app notification
            const notif = await Notification.create({
              recipient: assigneeId,
              type: 'assigned',
              message: `${req.user.name} assigned you "${title}"`,
              task: task._id,
              project: projectId
            });
            io.to(`user:${assigneeId}`).emit('notification', notif);

            // Email notification
            await sendEmail({
              to: assignee.email,
              subject: `You've been assigned: ${title}`,
              html: taskAssignedEmail(assignee.name, title, project.name)
            });
          }
        }
      }
    }

    io.to(`board:${projectId}`).emit('task-created', { task });
    res.status(201).json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET ALL TASKS FOR A PROJECT
export const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignees', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('comments.user', 'name email avatar')
      .sort({ order: 1 });

    res.json({ tasks });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET SINGLE TASK
export const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId)
      .populate('assignees', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('comments.user', 'name email avatar');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// UPDATE TASK
export const updateTask = async (req, res) => {
  try {
    const { version, ...updates } = req.body;

    // Concurrency check using version field
    const task = await Task.findOneAndUpdate(
      { _id: req.params.taskId, version: version },
      { ...updates, $inc: { version: 1 } },
      { new: true }
    ).populate('assignees', 'name email avatar');

    if (!task) {
      return res.status(409).json({
        message: 'Conflict: Task was updated by someone else. Please refresh.'
      });
    }

    // Emit to board
    io.to(`board:${task.project}`).emit('task-updated', { task });

    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// MOVE TASK (drag and drop)
export const moveTask = async (req, res) => {
  try {
    const { columnId, order } = req.body;

    const task = await Task.findByIdAndUpdate(
      req.params.taskId,
      { columnId, order },
      { new: true }
    );

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Get project and workspace for activity log
    const project = await Project.findById(task.project);

    // Log activity
    if (project) {
      const log = await ActivityLog.create({
        workspace: project.workspace,
        project: task.project,
        actor: req.user._id,
        action: `moved task "${task.title}" to a new column`,
        task: task._id
      });

      await log.populate('actor', 'name email avatar');

      // Emit activity to board
      io.to(`board:${task.project}`).emit('activity-logged', { log });
    }

    // Emit real-time move event
    io.to(`board:${task.project}`).emit('task-moved', {
      taskId: task._id,
      columnId,
      order
    });

    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE TASK
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.taskId);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    io.to(`board:${task.project}`).emit('task-deleted', { taskId: task._id });

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ADD COMMENT
export const addComment = async (req, res) => {
  try {
    const { text } = req.body;

    const task = await Task.findByIdAndUpdate(
      req.params.taskId,
      {
        $push: {
          comments: {
            user: req.user._id,
            text,
            createdAt: new Date()
          }
        }
      },
      { new: true }
    ).populate('comments.user', 'name email avatar');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const newComment = task.comments[task.comments.length - 1];

    io.to(`board:${task.project}`).emit('comment-added', {
      taskId: task._id,
      comment: newComment
    });

    // Notify task assignees about new comment
if (task.assignees?.length > 0) {
  for (const assigneeId of task.assignees) {
    if (assigneeId.toString() !== req.user._id.toString()) {
      const notif = await Notification.create({
        recipient: assigneeId,
        type: 'comment',
        message: `${req.user.name} commented on "${task.title}"`,
        task: task._id,
        project: task.project
      });

      // Push notification in real-time
      io.to(`user:${assigneeId}`).emit('notification', notif);
    }
  }
}

    res.json({ comment: newComment });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// TOGGLE CHECKLIST ITEM
export const toggleChecklist = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const item = task.checklist.id(req.params.itemId);
    if (!item) {
      return res.status(404).json({ message: 'Checklist item not found' });
    }

    item.completed = !item.completed;
    await task.save();

    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// SEARCH TASKS
export const searchTasks = async (req, res) => {
  try {
    const { q } = req.query;
    const { projectId } = req.params;

    if (!q) return res.json({ tasks: [] });

    const tasks = await Task.find({
      project: projectId,
      $text: { $search: q }
    })
      .populate('assignees', 'name email avatar')
      .limit(10);

    res.json({ tasks });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};