import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext } from '@hello-pangea/dnd';
import { ArrowLeft, Plus } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import KanbanColumn from '../components/board/KanbanColumn';
import CreateTaskModal from '../components/board/CreateTaskModal';
import useBoardStore from '../store/boardStore';
import useSocket from '../hooks/useSocket';
import api from '../utils/axios';
import toast from 'react-hot-toast';

export default function BoardPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [selectedColumnId, setSelectedColumnId] = useState(null);
  const [project, setProject] = useState(null);

  const { tasks, isLoading, fetchTasks, moveTask, deleteTask } = useBoardStore();

  // Connect socket for real-time
  useSocket(projectId);

  useEffect(() => {
    loadBoard();
  }, [projectId]);

  const loadBoard = async () => {
    try {
      // Get workspaceId from localStorage
      const workspaceId = localStorage.getItem('lastWorkspaceId');
      const res = await api.get(`/workspaces/${workspaceId}/projects/${projectId}`);
      setProject(res.data.project);
      await fetchTasks(projectId);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load board');
    }
  };

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    // Dropped outside
    if (!destination) return;

    // Same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) return;

    await moveTask(draggableId, destination.droppableId, destination.index, projectId);
  };

  const handleAddTask = (columnId) => {
    setSelectedColumnId(columnId);
    setShowCreateTask(true);
  };

  const handleDeleteTask = async (taskId, columnId) => {
    if (window.confirm('Delete this task?')) {
      await deleteTask(taskId, columnId, projectId);
      toast.success('Task deleted');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="text-white text-lg">Loading board...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a]">
      <Navbar />

      <div className="pt-16">
        {/* Board header */}
        <div className="px-6 py-4 border-b border-slate-700 bg-[#1e293b] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-white font-bold text-xl">
                {project?.name || 'Loading...'}
              </h1>
              <p className="text-slate-400 text-sm">
                {project?.columns?.length} columns · Real-time collaboration active
              </p>
            </div>
          </div>

          {/* Live indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-green-400 text-xs font-medium">Live</span>
          </div>
        </div>

        {/* Kanban board */}
        <div className="p-6 overflow-x-auto">
          <DragDropContext onDragEnd={handleDragEnd}>
            <div className="flex gap-4" style={{ minWidth: 'max-content' }}>
              {project?.columns?.map((column) => (
                <KanbanColumn
                  key={column._id}
                  column={column}
                  tasks={tasks[column._id.toString()] || []}
                  onAddTask={handleAddTask}
                  onDeleteTask={handleDeleteTask}
                  onTaskClick={(task) => console.log('Task clicked:', task)}
                />
              ))}
            </div>
          </DragDropContext>
        </div>
      </div>

      {/* Create task modal */}
      {showCreateTask && selectedColumnId && (
        <CreateTaskModal
          projectId={projectId}
          columnId={selectedColumnId}
          onClose={() => {
            setShowCreateTask(false);
            setSelectedColumnId(null);
          }}
        />
      )}
    </div>
  );
}