import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { createServer } from 'http';
import { Server } from 'socket.io';
import authRoutes from './routes/auth.js';
import workspaceRoutes from './routes/workspace.js';
import projectRoutes from './routes/project.js';
import taskRoutes from './routes/task.js';
import notificationRoutes from './routes/notification.js';
import activityRoutes from './routes/activity.js';
import cron from 'node-cron';
import Task from './models/Task.js';
import User from './models/User.js';
import { sendEmail, deadlineReminderEmail } from './utils/email.js';
import NotificationModel from './models/Notification.js';
import chatRoutes from './routes/chat.js';


console.log('MONGO_URI:', process.env.MONGO_URI);

const app = express();
const httpServer = createServer(app);

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  process.env.CLIENT_URL
];

export const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    credentials: true
  }
});

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// Helmet AFTER cors
app.use(helmet({
  crossOriginResourcePolicy: false,
  crossOriginOpenerPolicy: false,
}));

app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/workspaces', workspaceRoutes);
app.use('/api/workspaces/:workspaceId/projects', projectRoutes);
app.use('/api/projects/:projectId/tasks', taskRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/projects/:projectId/activity', activityRoutes);
app.use('/api/workspaces/:workspaceId/chat', chatRoutes);



app.get('/', (req, res) => {
  res.json({ message: 'CollabHub API is running!' });
});


// Runs every day at 9 AM
cron.schedule('0 9 * * *', async () => {
  console.log('Running deadline reminder job...');
  try {
    const now = new Date();
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const dueSoonTasks = await Task.find({
      dueDate: { $gte: now, $lte: in24Hours },
    }).populate('assignees', 'name email')
      .populate('project', 'name');

    for (const task of dueSoonTasks) {
      for (const assignee of task.assignees) {
        // In-app notification
        const notif = await NotificationModel.create({
          recipient: assignee._id,
          type: 'deadline',
          message: `⚠️ "${task.title}" is due in less than 24 hours!`,
          task: task._id,
          project: task.project?._id
        });
        io.to(`user:${assignee._id}`).emit('notification', notif);

        // Email
        await sendEmail({
          to: assignee.email,
          subject: `⚠️ Task due soon: ${task.title}`,
          html: deadlineReminderEmail(
            assignee.name,
            task.title,
            task.dueDate,
            task.project?.name
          )
        });
      }
    }
    console.log(`Deadline reminders sent for ${dueSoonTasks.length} tasks`);
  } catch (error) {
    console.error('Cron job error:', error);
  }
});


const boardPresence = new Map();

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);
socket.on('join-workspace', ({ workspaceId }) => {
  socket.join(`workspace:${workspaceId}`);
});

socket.on('leave-workspace', ({ workspaceId }) => {
  socket.leave(`workspace:${workspaceId}`);
});

  socket.on('join-user-room', ({ userId }) => {
    socket.join(`user:${userId}`);
  });

  socket.on('join-board', ({ projectId, user }) => {
    socket.join(`board:${projectId}`);
    socket.currentBoard = projectId;
    socket.currentUser = user;

    if (!boardPresence.has(projectId)) {
      boardPresence.set(projectId, new Map());
    }
    boardPresence.get(projectId).set(socket.id, user);

    // Broadcast updated presence to everyone on board
    const activeUsers = [...boardPresence.get(projectId).values()];
    io.to(`board:${projectId}`).emit('presence-update', { activeUsers });
  });

  socket.on('leave-board', ({ projectId }) => {
    socket.leave(`board:${projectId}`);
    if (boardPresence.has(projectId)) {
      boardPresence.get(projectId).delete(socket.id);
      const activeUsers = [...boardPresence.get(projectId).values()];
      io.to(`board:${projectId}`).emit('presence-update', { activeUsers });
    }
  });

  socket.on('disconnect', () => {
    if (socket.currentBoard && boardPresence.has(socket.currentBoard)) {
      boardPresence.get(socket.currentBoard).delete(socket.id);
      const activeUsers = [...boardPresence.get(socket.currentBoard).values()];
      io.to(`board:${socket.currentBoard}`).emit('presence-update', { activeUsers });
    }
    console.log(`User disconnected: ${socket.id}`);
  });
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    httpServer.listen(process.env.PORT, () => {
      console.log(`Server running on port ${process.env.PORT}`);
    });
  })
  .catch((err) => console.error('MongoDB connection error:', err));