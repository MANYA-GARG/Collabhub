import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Users, Crown, Shield, Eye, User } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import api from '../utils/axios';
import toast from 'react-hot-toast';

const roleIcons = {
  owner: <Crown size={14} className="text-yellow-400" />,
  admin: <Shield size={14} className="text-blue-400" />,
  member: <User size={14} className="text-green-400" />,
  viewer: <Eye size={14} className="text-slate-400" />
};

const roleColors = {
  owner: 'text-yellow-400 bg-yellow-400/10',
  admin: 'text-blue-400 bg-blue-400/10',
  member: 'text-green-400 bg-green-400/10',
  viewer: 'text-slate-400 bg-slate-400/10'
};

export default function WorkspaceSettingsPage() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const [workspace, setWorkspace] = useState(null);
  const [inviteLink, setInviteLink] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchWorkspace();
  }, [workspaceId]);

  const fetchWorkspace = async () => {
    try {
      const res = await api.get(`/workspaces/${workspaceId}`);
      setWorkspace(res.data.workspace);
    } catch (error) {
      toast.error('Failed to load workspace');
    } finally {
      setIsLoading(false);
    }
  };

  const generateInviteLink = async () => {
    try {
      const res = await api.post(`/workspaces/${workspaceId}/invite`);
      setInviteLink(res.data.inviteLink);
      toast.success('Invite link generated!');
    } catch (error) {
      toast.error('Failed to generate invite link');
    }
  };

  const copyInviteLink = () => {
    navigator.clipboard.writeText(inviteLink);
    toast.success('Copied to clipboard!');
  };

  const updateRole = async (userId, role) => {
    try {
      await api.patch(`/workspaces/${workspaceId}/members/${userId}/role`, { role });
      toast.success('Role updated!');
      fetchWorkspace();
    } catch (error) {
      toast.error('Failed to update role');
    }
  };

  const removeMember = async (userId) => {
    if (!window.confirm('Remove this member?')) return;
    try {
      await api.delete(`/workspaces/${workspaceId}/members/${userId}`);
      toast.success('Member removed');
      fetchWorkspace();
    } catch (error) {
      toast.error('Failed to remove member');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a]">
      <Navbar />
      <div className="pt-16 max-w-3xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-white font-bold text-2xl">{workspace?.name}</h1>
            <p className="text-slate-400 text-sm">Workspace Settings</p>
          </div>
        </div>

        {/* Invite Section */}
        <div className="bg-[#1e293b] rounded-xl border border-slate-700 p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Users size={18} className="text-indigo-400" />
            <h2 className="text-white font-semibold text-lg">Invite Members</h2>
          </div>
          <p className="text-slate-400 text-sm mb-4">
            Share this link with anyone you want to invite to this workspace.
          </p>

          {inviteLink ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={inviteLink}
                readOnly
                className="flex-1 bg-[#0f172a] border border-slate-600 rounded-lg px-4 py-2.5 text-slate-300 text-sm focus:outline-none"
              />
              <button
                onClick={copyInviteLink}
                className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition text-sm font-medium"
              >
                <Copy size={16} />
                Copy
              </button>
            </div>
          ) : (
            <button
              onClick={generateInviteLink}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition text-sm font-medium"
            >
              Generate Invite Link
            </button>
          )}
        </div>

        {/* Members List */}
        <div className="bg-[#1e293b] rounded-xl border border-slate-700 p-6">
          <h2 className="text-white font-semibold text-lg mb-4">
            Members ({workspace?.members?.length})
          </h2>

          <div className="space-y-3">
            {workspace?.members?.map((member) => (
              <div
                key={member.user._id}
                className="flex items-center justify-between p-3 bg-[#0f172a] rounded-lg border border-slate-700"
              >
                {/* Avatar + Name */}
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-indigo-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-bold">
                      {member.user.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">{member.user.name}</p>
                    <p className="text-slate-500 text-xs">{member.user.email}</p>
                  </div>
                </div>

                {/* Role + Actions */}
                <div className="flex items-center gap-3">
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${roleColors[member.role]}`}>
                    {roleIcons[member.role]}
                    {member.role}
                  </div>

                  {member.role !== 'owner' && (
                    <div className="flex items-center gap-2">
                      <select
                        value={member.role}
                        onChange={(e) => updateRole(member.user._id, e.target.value)}
                        className="bg-slate-700 border border-slate-600 text-slate-300 text-xs rounded-lg px-2 py-1 focus:outline-none"
                      >
                        <option value="admin">Admin</option>
                        <option value="member">Member</option>
                        <option value="viewer">Viewer</option>
                      </select>
                      <button
                        onClick={() => removeMember(member.user._id)}
                        className="text-xs text-red-400 hover:text-red-300 px-2 py-1 hover:bg-red-400/10 rounded transition"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}