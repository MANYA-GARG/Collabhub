import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/axios';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

export default function JoinWorkspacePage() {
  const { inviteToken } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [workspaceInfo, setWorkspaceInfo] = useState(null);
  const [error, setError] = useState('');
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    // Save invite token to localStorage so we can use it after login
    localStorage.setItem('pendingInviteToken', inviteToken);

    if (isAuthenticated) {
      fetchWorkspaceInfo();
    }
  }, [isAuthenticated]);

  const fetchWorkspaceInfo = async () => {
    try {
      // Try to get workspace info from token
      const res = await api.get(`/workspaces/invite-info/${inviteToken}`);
      setWorkspaceInfo(res.data.workspace);
    } catch (error) {
      setError('Invalid or expired invite link');
    }
  };

  const handleJoin = async () => {
    setIsLoading(true);
    try {
      await api.post(`/workspaces/join/${inviteToken}`);
      localStorage.removeItem('pendingInviteToken');
      setJoined(true);
      toast.success('Joined workspace successfully!');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to join workspace');
    } finally {
      setIsLoading(false);
    }
  };

  // Not logged in — redirect to login with return URL
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4">
        <div className="bg-[#1e293b] rounded-2xl p-8 border border-slate-700 text-center max-w-md w-full shadow-2xl">
          <div className="w-16 h-16 bg-indigo-600/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">🔗</span>
          </div>
          <h2 className="text-white font-bold text-xl mb-2">You've been invited!</h2>
          <p className="text-slate-400 text-sm mb-6">
            Please login or create an account to join this workspace.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => navigate(`/login?redirect=/invite/${inviteToken}`)}
              className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition"
            >
              Login
            </button>
            <button
              onClick={() => navigate(`/register?redirect=/invite/${inviteToken}`)}
              className="flex-1 py-3 border border-slate-600 hover:border-slate-500 text-slate-300 hover:text-white font-semibold rounded-lg transition"
            >
              Register
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Joined successfully
  if (joined) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="bg-[#1e293b] rounded-2xl p-8 border border-slate-700 text-center max-w-md w-full">
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="text-white font-bold text-xl mb-2">Successfully Joined!</h2>
          <p className="text-slate-400 text-sm">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="bg-[#1e293b] rounded-2xl p-8 border border-slate-700 text-center max-w-md w-full">
          <div className="text-5xl mb-4">❌</div>
          <p className="text-red-400 text-lg mb-4">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Logged in — show join confirmation
  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4">
      <div className="bg-[#1e293b] rounded-2xl p-8 border border-slate-700 text-center max-w-md w-full shadow-2xl">
        <div className="text-5xl mb-4">🔗</div>
        <h2 className="text-white font-bold text-xl mb-2">Workspace Invite</h2>

        {workspaceInfo ? (
          <>
            <div className="bg-[#0f172a] rounded-xl p-4 border border-slate-700 mb-6">
              <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-2">
                <span className="text-white font-bold text-xl">
                  {workspaceInfo.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <p className="text-white font-semibold">{workspaceInfo.name}</p>
              <p className="text-slate-400 text-sm mt-1">
                {workspaceInfo.members?.length} member(s)
              </p>
            </div>
          </>
        ) : (
          <p className="text-slate-400 text-sm mb-6">
            You've been invited to join a workspace on CollabHub.
          </p>
        )}

        <div className="flex gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex-1 py-3 border border-slate-600 text-slate-300 hover:text-white rounded-lg transition"
          >
            Cancel
          </button>
          <button
            onClick={handleJoin}
            disabled={isLoading}
            className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold rounded-lg transition"
          >
            {isLoading ? 'Joining...' : 'Join Workspace'}
          </button>
        </div>
      </div>
    </div>
  );
}