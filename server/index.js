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

console.log('MONGO_URI:', process.env.MONGO_URI);

const app = express();
const httpServer = createServer(app);

export const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL,
    credentials: true
  }
});

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/workspaces', workspaceRoutes);
app.use('/api/workspaces/:workspaceId/projects', projectRoutes);
app.use('/api/projects/:projectId/tasks', taskRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/projects/:projectId/activity', activityRoutes);


app.get('/', (req, res) => {
  res.json({ message: 'CollabHub API is running!' });
});

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Join personal room for notifications
  socket.on('join-user-room', ({ userId }) => {
    socket.join(`user:${userId}`);
  });

  socket.on('join-board', ({ projectId }) => {
    socket.join(`board:${projectId}`);
    console.log(`User joined board: ${projectId}`);
  });

  socket.on('leave-board', ({ projectId }) => {
    socket.leave(`board:${projectId}`);
  });

  socket.on('disconnect', () => {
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