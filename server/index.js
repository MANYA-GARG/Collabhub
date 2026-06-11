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

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  process.env.CLIENT_URL
];

export const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    credentials: true
  }
});

app.use(helmet());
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

const boardPresence = new Map();

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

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