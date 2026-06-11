import { useState } from 'react';
import { X, Link } from 'lucide-react';
import api from '../../utils/axios';
import toast from 'react-hot-toast';
import useWorkspaceStore from '../../store/workspaceStore';

export default function JoinWorkspaceModal({ onClose }) {
  const [inviteLink, setInviteLink] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { fetchWorkspaces } = useWorkspaceStore();

  const extractToken = (input) => {
    // Handle both full URL and raw token
    if (input.includes('/invite/')) {
      return input.split('/invite/')[1].trim();
    }
    return input.trim();
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!inviteLink.trim()) return;

    setIsLoading(true);
    try {
      const token = extractToken(inviteLink);
      await api.post(`/workspaces/join/${token}`);
      await fetchWorkspaces();
      toast.success('Joined workspace successfully! 🎉');
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid invite link');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-[#1e293b] rounded-2xl p-6 w-full max-w-md border border-slate-700 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white font-bold text-xl">Join a Workspace</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Info */}
        <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 mb-5">
          <p className="text-indigo-300 text-sm">
            Ask your workspace admin to generate an invite link from workspace settings, then paste it below.
          </p>
        </div>

        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Invite Link or Token
            </label>
            <div className="flex items-center gap-2 bg-[#0f172a] border border-slate-600 rounded-lg px-4 py-3 focus-within:border-indigo-500 transition">
              <Link size={16} className="text-slate-400 flex-shrink-0" />
              <input
                type="text"
                value={inviteLink}
                onChange={(e) => setInviteLink(e.target.value)}
                className="bg-transparent text-white text-sm placeholder-slate-500 focus:outline-none w-full"
                placeholder="Paste invite link or token here..."
                required
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-slate-600 text-slate-300 hover:text-white rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !inviteLink.trim()}
              className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold rounded-lg transition"
            >
              {isLoading ? 'Joining...' : 'Join Workspace'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}