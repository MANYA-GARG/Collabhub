import { create } from 'zustand';
import api from '../utils/axios';

const useProjectStore = create((set) => ({
  projects: [],
  currentProject: null,
  isLoading: false,

  fetchProjects: async (workspaceId) => {
    set({ isLoading: true });
    try {
      const res = await api.get(`/workspaces/${workspaceId}/projects`);
      set({ projects: res.data.projects, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  createProject: async (workspaceId, name, description) => {
    try {
      const res = await api.post(`/workspaces/${workspaceId}/projects`, {
        name,
        description
      });
      set((state) => ({
        projects: [...state.projects, res.data.project]
      }));
      return { success: true, project: res.data.project };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  setCurrentProject: (project) => {
    set({ currentProject: project });
  }
}));

export default useProjectStore;