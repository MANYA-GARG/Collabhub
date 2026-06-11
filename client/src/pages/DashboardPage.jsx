import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Layout, Users, ChevronRight, Folder,Settings } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import CreateWorkspaceModal from '../components/workspace/CreateWorkspaceModal';
import CreateProjectModal from '../components/workspace/CreateProjectModal';
import useWorkspaceStore from '../store/workspaceStore';
import useProjectStore from '../store/projectStore';
import useAuthStore from '../store/authStore';



export default function DashboardPage() {
  const [showCreateWorkspace, setShowCreateWorkspace] = useState(false);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);

  const { workspaces, fetchWorkspaces, isLoading } = useWorkspaceStore();
  const { projects, fetchProjects } = useProjectStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchWorkspaces();
  }, []);

 useEffect(() => {
  if (workspaces.length > 0 && !selectedWorkspace) {
    setSelectedWorkspace(workspaces[0]);
    fetchProjects(workspaces[0]._id);
    localStorage.setItem('lastWorkspaceId', workspaces[0]._id);
  }
}, [workspaces]);

  const handleWorkspaceClick = (workspace) => {
  setSelectedWorkspace(workspace);
  fetchProjects(workspace._id);
  localStorage.setItem('lastWorkspaceId', workspace._id);
};

  const handleProjectClick = (project) => {
    navigate(`/board/${project._id}`);
  };

  return (
    <div className="min-h-screen bg-[#0f172a]">
      <Navbar />

      <div className="flex pt-16">
        {/* Sidebar */}
        <aside className="w-64 h-[calc(100vh-64px)] bg-[#1e293b] border-r border-slate-700 fixed left-0 top-16 overflow-y-auto">
          <div className="p-4">
            {/* Workspaces header */}
            <div className="flex items-center justify-between mb-3">
              <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                Workspaces
              </span>
              <button
                onClick={() => setShowCreateWorkspace(true)}
                className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition"
              >
                <Plus size={16} />
              </button>
            </div>

            {/* Workspace list */}
            {isLoading ? (
              <div className="text-slate-500 text-sm">Loading...</div>
            ) : workspaces.length === 0 ? (
              <div className="text-slate-500 text-sm">No workspaces yet</div>
            ) : (
              <div className="space-y-1">
                {workspaces.map((workspace) => (
                  <button
                    key={workspace._id}
                    onClick={() => handleWorkspaceClick(workspace)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition text-left ${
                      selectedWorkspace?._id === workspace._id
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <div className="w-6 h-6 bg-indigo-500 rounded flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs font-bold">
                        {workspace.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="text-sm truncate">{workspace.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Main content */}
        <main className="ml-64 flex-1 p-8">
          {/* Welcome header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white">
              Welcome back, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="text-slate-400 mt-1">
              Here's what's happening in your workspace
            </p>
          </div>

          {selectedWorkspace ? (
            <>
              {/* Workspace info */}
              <div className="bg-[#1e293b] rounded-xl p-6 border border-slate-700 mb-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center">
                      <span className="text-white font-bold text-xl">
                        {selectedWorkspace.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h2 className="text-white font-bold text-xl">
                        {selectedWorkspace.name}
                      </h2>
                      <p className="text-slate-400 text-sm">
                        {selectedWorkspace.members?.length} member(s)
                      </p>
                    </div>
                  </div>

                 <div className="flex items-center gap-3">
  <button
    onClick={() => navigate(`/workspace/${selectedWorkspace._id}/settings`)}
    className="flex items-center gap-2 px-4 py-2 border border-slate-600 hover:border-slate-500 text-slate-300 hover:text-white rounded-lg transition font-medium"
  >
    <Settings size={18} />
    Members
  </button>
  <button
    onClick={() => setShowCreateProject(true)}
    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition font-medium"
  >
    <Plus size={18} />
    New Project
  </button>
</div>
                </div>
         
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-[#1e293b] rounded-xl p-5 border border-slate-700">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-indigo-500/20 rounded-lg">
                      <Folder size={18} className="text-indigo-400" />
                    </div>
                    <span className="text-slate-400 text-sm">Projects</span>
                  </div>
                  <p className="text-white text-2xl font-bold">{projects.length}</p>
                </div>

                <div className="bg-[#1e293b] rounded-xl p-5 border border-slate-700">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-purple-500/20 rounded-lg">
                      <Users size={18} className="text-purple-400" />
                    </div>
                    <span className="text-slate-400 text-sm">Members</span>
                  </div>
                  <p className="text-white text-2xl font-bold">
                    {selectedWorkspace.members?.length}
                  </p>
                </div>

                <div className="bg-[#1e293b] rounded-xl p-5 border border-slate-700">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-green-500/20 rounded-lg">
                      <Layout size={18} className="text-green-400" />
                    </div>
                    <span className="text-slate-400 text-sm">Active Boards</span>
                  </div>
                  <p className="text-white text-2xl font-bold">{projects.length}</p>
                </div>
              </div>

              {/* Projects grid */}
              <div>
                <h3 className="text-white font-semibold text-lg mb-4">Projects</h3>

                {projects.length === 0 ? (
                  <div className="bg-[#1e293b] rounded-xl border border-dashed border-slate-600 p-12 text-center">
                    <Layout size={40} className="text-slate-600 mx-auto mb-3" />
                    <p className="text-slate-400 font-medium">No projects yet</p>
                    <p className="text-slate-500 text-sm mt-1">
                      Create your first project to get started
                    </p>
                    <button
                      onClick={() => setShowCreateProject(true)}
                      className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition text-sm font-medium"
                    >
                      Create Project
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {projects.map((project) => (
                      <button
                        key={project._id}
                        onClick={() => handleProjectClick(project)}
                        className="bg-[#1e293b] rounded-xl p-5 border border-slate-700 hover:border-indigo-500 transition text-left group"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                            <Layout size={18} className="text-white" />
                          </div>
                          <ChevronRight
                            size={18}
                            className="text-slate-600 group-hover:text-indigo-400 transition"
                          />
                        </div>
                        <h4 className="text-white font-semibold mb-1">{project.name}</h4>
                        <p className="text-slate-400 text-sm line-clamp-2">
                          {project.description || 'No description'}
                        </p>
                        <div className="mt-3 flex items-center gap-2">
                          <span className="text-xs text-slate-500">
                            {project.columns?.length} columns
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            /* No workspace state */
            <div className="flex flex-col items-center justify-center h-96">
              <div className="w-16 h-16 bg-indigo-600/20 rounded-2xl flex items-center justify-center mb-4">
                <Layout size={32} className="text-indigo-400" />
              </div>
              <h2 className="text-white font-bold text-xl mb-2">No workspace yet</h2>
              <p className="text-slate-400 mb-6">Create your first workspace to get started</p>
              <button
                onClick={() => setShowCreateWorkspace(true)}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition font-medium"
              >
                <Plus size={18} />
                Create Workspace
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {showCreateWorkspace && (
        <CreateWorkspaceModal onClose={() => setShowCreateWorkspace(false)} />
      )}
      {showCreateProject && selectedWorkspace && (
        <CreateProjectModal
          workspaceId={selectedWorkspace._id}
          onClose={() => setShowCreateProject(false)}
        />
      )}
    </div>
  );
}