import { create } from 'zustand';
import api from '../utils/axios';

const useWorkspaceStore = create((set) => ({
  workspaces: [],
  currentWorkspace: null,
  isLoading: false,

  fetchWorkspaces: async () => {
    set({ isLoading: true });
    try {
      const res = await api.get('/workspaces');
      set({ workspaces: res.data.workspaces, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  createWorkspace: async (name, description) => {
    try {
      const res = await api.post('/workspaces', { name, description });
      set((state) => ({
        workspaces: [...state.workspaces, res.data.workspace]
      }));
      return { success: true, workspace: res.data.workspace };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  setCurrentWorkspace: (workspace) => {
    set({ currentWorkspace: workspace });
  }
}));

export default useWorkspaceStore;