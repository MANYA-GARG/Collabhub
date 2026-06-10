import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import useBoardStore from '../store/boardStore';

const SOCKET_URL = 'http://localhost:5000';

export default function useSocket(projectId) {
  const socketRef = useRef(null);
  const { addTaskFromSocket, moveTaskFromSocket, deleteTaskFromSocket } = useBoardStore();

  useEffect(() => {
    if (!projectId) return;

    // Connect to socket
    socketRef.current = io(SOCKET_URL, {
      withCredentials: true
    });

    // Join board room
    socketRef.current.emit('join-board', { projectId });

    // Listen for real-time events
    socketRef.current.on('task-created', ({ task }) => {
      addTaskFromSocket(task);
    });

    socketRef.current.on('task-moved', (data) => {
      moveTaskFromSocket(data);
    });

    socketRef.current.on('task-deleted', (data) => {
      deleteTaskFromSocket(data);
    });

    // Cleanup on unmount
    return () => {
      socketRef.current.emit('leave-board', { projectId });
      socketRef.current.disconnect();
    };
  }, [projectId]);

  return socketRef.current;
}