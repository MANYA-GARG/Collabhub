import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/axios';
import toast from 'react-hot-toast';

export default function JoinWorkspacePage() {
  const { inviteToken } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    joinWorkspace();
  }, []);

  const joinWorkspace = async () => {
    try {
      await api.post(`/workspaces/join/${inviteToken}`);
      toast.success('Joined workspace successfully!');
      navigate('/dashboard');
    } catch (error) {
      setError(error.response?.data?.message || 'Invalid invite link');
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Joining workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
      <div className="bg-[#1e293b] rounded-2xl p-8 border border-slate-700 text-center max-w-md w-full">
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