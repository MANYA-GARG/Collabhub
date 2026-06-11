import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import useBoardStore from '../store/boardStore';
import useNotificationStore from '../store/notificationStore';
import useAuthStore from '../store/authStore';

const SOCKET_URL = 'http://localhost:5000';

export default function useSocket(projectId) {
  const socketRef = useRef(null);
  const { addTaskFromSocket, moveTaskFromSocket, deleteTaskFromSocket } = useBoardStore();
  const { addNotification } = useNotificationStore();
  const { user } = useAuthStore();

  useEffect(() => {
    if (!projectId) return;

    socketRef.current = io(SOCKET_URL, { withCredentials: true });

    // Join personal room for notifications
    if (user?._id) {
      socketRef.current.emit('join-user-room', { userId: user._id });
    }

    // Join board room
    socketRef.current.emit('join-board', { projectId });

    // Task events
    socketRef.current.on('task-created', ({ task }) => {
      addTaskFromSocket(task);
    });

    socketRef.current.on('task-moved', (data) => {
      moveTaskFromSocket(data);
    });

    socketRef.current.on('task-deleted', (data) => {
      deleteTaskFromSocket(data);
    });

    // Activity feed
    socketRef.current.on('activity-logged', ({ log }) => {
      if (window.__addActivityLog) {
        window.__addActivityLog(log);
      }
    });

    // Notifications
    socketRef.current.on('notification', (notif) => {
      addNotification(notif);
    });

    return () => {
      socketRef.current.emit('leave-board', { projectId });
      socketRef.current.disconnect();
    };
  }, [projectId]);

  return socketRef.current;
}