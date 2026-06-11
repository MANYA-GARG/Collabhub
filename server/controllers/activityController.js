import ActivityLog from '../models/ActivityLog.js';

// GET ACTIVITY FOR A PROJECT
export const getProjectActivity = async (req, res) => {
  try {
    const logs = await ActivityLog.find({
      project: req.params.projectId
    })
      .populate('actor', 'name email avatar')
      .populate('task', 'title')
      .sort({ createdAt: -1 })
      .limit(30);

    res.json({ logs });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};