import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext } from '@hello-pangea/dnd';
import { ArrowLeft, Users } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import KanbanColumn from '../components/board/KanbanColumn';
import CreateTaskModal from '../components/board/CreateTaskModal';
import TaskDetailModal from '../components/board/TaskDetailModal';
import ActivityFeed from '../components/board/ActivityFeed';
import SearchBar from '../components/common/SearchBar';
import PresenceIndicator from '../components/board/PresenceIndicator';
import MyTasksSidebar from '../components/board/MyTasksSidebar';
import WorkspaceChat from '../components/workspace/WorkspaceChat';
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
  const [selectedTask, setSelectedTask] = useState(null);
  const [workspaceId, setWorkspaceId] = useState(null);
  const [isChatCollapsed, setIsChatCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('board'); // 'board' | 'mytasks' | 'activity'

  const { tasks, isLoading, fetchTasks, moveTask, deleteTask } = useBoardStore();
  const { socket, activeUsers } = useSocket(projectId);

  useEffect(() => {
    loadBoard();
  }, [projectId]);

  const loadBoard = async () => {
    try {
      const wsId = localStorage.getItem('lastWorkspaceId');
      setWorkspaceId(wsId);
      const res = await api.get(`/workspaces/${wsId}/projects/${projectId}`);
      setProject(res.data.project);
      await fetchTasks(projectId);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load board');
    }
  };

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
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
  const handleMarkAsDone = async (task) => {
  // Find the "Done" column
  const doneColumn = project?.columns?.find(
    c => c.name.toLowerCase() === 'done'
  );

  if (!doneColumn) {
    toast.error('No "Done" column found on this board');
    return;
  }

  // Already in done column
  if (task.columnId?.toString() === doneColumn._id?.toString()) {
    toast('Task is already in Done!', { icon: '✅' });
    return;
  }

  await moveTask(task._id, doneColumn._id.toString(), 999, projectId);
  toast.success('Task marked as done! ✅');
};

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="text-white text-lg">Loading board...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col">
      <Navbar />

      <div className="flex flex-col flex-1 pt-16">
        {/* Board header */}
        <div className="px-6 py-3 border-b border-slate-700 bg-[#1e293b] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-white font-bold text-xl">{project?.name || 'Loading...'}</h1>
              <p className="text-slate-400 text-sm">
                {project?.columns?.length} columns · Real-time collaboration active
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-1 bg-[#0f172a] rounded-lg p-1">
            {['board', 'mytasks', 'activity'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                  activeTab === tab
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab === 'board' ? '📋 Board' : tab === 'mytasks' ? '✅ My Tasks' : '📊 Activity'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <PresenceIndicator activeUsers={activeUsers} />
            <SearchBar projectId={projectId} />
            <button
              onClick={() => navigate(`/workspace/${workspaceId}/settings`)}
              className="flex items-center gap-2 px-3 py-2 border border-slate-600 hover:border-indigo-500 text-slate-300 hover:text-white rounded-lg transition text-sm"
            >
              <Users size={16} />
              Members
            </button>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-green-400 text-xs font-medium">Live</span>
            </div>
          </div>
        </div>

        {/* Main content area */}
        <div className="flex flex-1 overflow-hidden">

          {/* Left — My Tasks (only when mytasks tab) */}
          {activeTab === 'mytasks' && (
            <div className="w-72 flex-shrink-0 p-4 border-r border-slate-700 overflow-y-auto">
              <MyTasksSidebar
  projectId={projectId}
  tasks={tasks}
  columns={project?.columns}
  onTaskClick={(task) => setSelectedTask(task)}
  onTaskDone={handleMarkAsDone}
/>
            </div>
          )}

          {/* Center — Board or Activity */}
          <div className="flex-1 overflow-auto p-4">
            {activeTab === 'activity' ? (
              <div className="max-w-2xl">
                <ActivityFeed projectId={projectId} />
              </div>
            ) : (
              <DragDropContext onDragEnd={handleDragEnd}>
                <div className="flex gap-4" style={{ minWidth: 'max-content' }}>
                  {project?.columns?.map((column) => (
                    <KanbanColumn
                      key={column._id}
                      column={column}
                      tasks={tasks[column._id.toString()] || []}
                      onAddTask={handleAddTask}
                      onDeleteTask={handleDeleteTask}
                      onTaskClick={(task) => setSelectedTask(task)}
                    />
                  ))}
                </div>
              </DragDropContext>
            )}
          </div>

          {/* Right — Chat Panel */}
          {!isChatCollapsed && workspaceId && (
            <div className="flex-shrink-0 p-4 border-l border-slate-700">
              <WorkspaceChat
                workspaceId={workspaceId}
                isCollapsed={false}
                onToggle={() => setIsChatCollapsed(true)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Floating chat button when collapsed */}
      {isChatCollapsed && workspaceId && (
        <WorkspaceChat
          workspaceId={workspaceId}
          isCollapsed={true}
          onToggle={() => setIsChatCollapsed(false)}
        />
      )}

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

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          projectId={projectId}
          onClose={() => setSelectedTask(null)}
          onUpdate={(updatedTask) => setSelectedTask(updatedTask)}
        />
      )}
    </div>
  );
}