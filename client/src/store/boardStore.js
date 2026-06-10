import { create } from 'zustand';
import api from '../utils/axios';

const useBoardStore = create((set, get) => ({
  tasks: {},
  currentProject: null,
  isLoading: false,

  fetchBoard: async (projectId) => {
    set({ isLoading: true });
    try {
      const [projectRes, tasksRes] = await Promise.all([
        api.get(`/workspaces/placeholder/projects/${projectId}`).catch(() =>
          api.get(`/workspaces/${localStorage.getItem('lastWorkspaceId')}/projects/${projectId}`)
        ),
        api.get(`/projects/${projectId}/tasks`)
      ]);

      // Group tasks by columnId
      const tasksByColumn = {};
      tasksRes.data.tasks.forEach(task => {
        const colId = task.columnId.toString();
        if (!tasksByColumn[colId]) tasksByColumn[colId] = [];
        tasksByColumn[colId].push(task);
      });

      set({
        currentProject: projectRes.data.project,
        tasks: tasksByColumn,
        isLoading: false
      });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  fetchTasks: async (projectId) => {
    try {
      const res = await api.get(`/projects/${projectId}/tasks`);
      const tasksByColumn = {};
      res.data.tasks.forEach(task => {
        const colId = task.columnId.toString();
        if (!tasksByColumn[colId]) tasksByColumn[colId] = [];
        tasksByColumn[colId].push(task);
      });
      set({ tasks: tasksByColumn });
    } catch (error) {
      console.error(error);
    }
  },

  createTask: async (projectId, taskData) => {
    try {
      const res = await api.post(`/projects/${projectId}/tasks`, taskData);
      const task = res.data.task;
      const colId = task.columnId.toString();

      set(state => ({
        tasks: {
          ...state.tasks,
          [colId]: [...(state.tasks[colId] || []), task]
        }
      }));
      return { success: true, task };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  moveTask: async (taskId, newColumnId, newOrder, projectId) => {
    const snapshot = get().tasks;

    // Optimistic update
    set(state => {
      const newTasks = { ...state.tasks };
      let movedTask = null;

      // Remove from old column
      Object.keys(newTasks).forEach(colId => {
        const idx = newTasks[colId]?.findIndex(t => t._id === taskId);
        if (idx !== -1 && idx !== undefined) {
          movedTask = { ...newTasks[colId][idx], columnId: newColumnId };
          newTasks[colId] = newTasks[colId].filter(t => t._id !== taskId);
        }
      });

      // Add to new column
      if (movedTask) {
        const colKey = newColumnId.toString();
        newTasks[colKey] = [...(newTasks[colKey] || []), movedTask];
      }

      return { tasks: newTasks };
    });

    try {
      await api.patch(`/projects/${projectId}/tasks/${taskId}/move`, {
        columnId: newColumnId,
        order: newOrder
      });
    } catch (error) {
      // Rollback on failure
      set({ tasks: snapshot });
    }
  },

  deleteTask: async (taskId, columnId, projectId) => {
    set(state => ({
      tasks: {
        ...state.tasks,
        [columnId]: state.tasks[columnId]?.filter(t => t._id !== taskId) || []
      }
    }));
    try {
      await api.delete(`/projects/${projectId}/tasks/${taskId}`);
    } catch (error) {
      console.error(error);
    }
  },

  addTaskFromSocket: (task) => {
    const colId = task.columnId.toString();
    set(state => ({
      tasks: {
        ...state.tasks,
        [colId]: [...(state.tasks[colId] || []), task]
      }
    }));
  },

  moveTaskFromSocket: ({ taskId, columnId, order }) => {
    set(state => {
      const newTasks = { ...state.tasks };
      let movedTask = null;

      Object.keys(newTasks).forEach(colId => {
        const idx = newTasks[colId]?.findIndex(t => t._id === taskId);
        if (idx !== -1 && idx !== undefined) {
          movedTask = { ...newTasks[colId][idx], columnId };
          newTasks[colId] = newTasks[colId].filter(t => t._id !== taskId);
        }
      });

      if (movedTask) {
        const colKey = columnId.toString();
        newTasks[colKey] = [...(newTasks[colKey] || []), movedTask];
      }

      return { tasks: newTasks };
    });
  },

  deleteTaskFromSocket: ({ taskId }) => {
    set(state => {
      const newTasks = { ...state.tasks };
      Object.keys(newTasks).forEach(colId => {
        newTasks[colId] = newTasks[colId]?.filter(t => t._id !== taskId) || [];
      });
      return { tasks: newTasks };
    });
  }
}));

export default useBoardStore;