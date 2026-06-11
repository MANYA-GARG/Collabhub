import ChatMessage from '../models/ChatMessage.js';
import { io } from '../index.js';

export const getMessages = async (req, res) => {
  try {
    const messages = await ChatMessage.find({
      workspace: req.params.workspaceId
    })
      .populate('sender', 'name avatar')
      .sort({ createdAt: 1 })
      .limit(50);

    res.json({ messages });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { text } = req.body;

    const message = await ChatMessage.create({
      workspace: req.params.workspaceId,
      sender: req.user._id,
      text
    });

    await message.populate('sender', 'name avatar');

    // Broadcast to workspace room
    io.to(`workspace:${req.params.workspaceId}`).emit('new-message', { message });

    res.status(201).json({ message });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};