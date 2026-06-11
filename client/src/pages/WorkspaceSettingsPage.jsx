import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Users, Crown, Shield, Eye, User, Link, Check } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import api from '../utils/axios';
import toast from 'react-hot-toast';

const roleConfig = {
  owner: { icon: Crown, color: 'text-yellow-400', bg: 'bg-yellow-400/10', label: 'Owner' },
  admin: { icon: Shield, color: 'text-blue-400', bg: 'bg-blue-400/10', label: 'Admin' },
  member: { icon: User, color: 'text-green-400', bg: 'bg-green-400/10', label: 'Member' },
  viewer: { icon: Eye, color: 'text-slate-400', bg: 'bg-slate-400/10', label: 'Viewer' }
};

export default function WorkspaceSettingsPage() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const [workspace, setWorkspace] = useState(null);
  const [inviteLink, setInviteLink] = useState('');
  const [inviteToken, setInviteToken] = useState('');
  const [copied, setCopied] = useState(false);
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
      setInviteToken(res.data.inviteToken);
      toast.success('Invite link generated!');
    } catch (error) {
      toast.error('Failed to generate invite link');
    }
  };

  const copyLink = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied!');
    setTimeout(() => setCopied(false), 2000);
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
            <p className="text-slate-400 text-sm">{workspace?.members?.length} members</p>
          </div>
        </div>

        {/* Invite Section — Most prominent */}
        <div className="bg-[#1e293b] rounded-xl border border-indigo-500/30 p-6 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-indigo-600/20 rounded-lg">
              <Link size={18} className="text-indigo-400" />
            </div>
            <div>
              <h2 className="text-white font-semibold">Invite People</h2>
              <p className="text-slate-400 text-xs">Generate a link and share it with teammates</p>
            </div>
          </div>

          {!inviteLink ? (
            <button
              onClick={generateInviteLink}
              className="w-full mt-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition flex items-center justify-center gap-2"
            >
              <Link size={18} />
              Generate Invite Link
            </button>
          ) : (
            <div className="mt-4 space-y-3">
              {/* Full invite link */}
              <div>
                <p className="text-slate-400 text-xs mb-1">Share this link:</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inviteLink}
                    readOnly
                    className="flex-1 bg-[#0f172a] border border-slate-600 rounded-lg px-3 py-2 text-slate-300 text-sm focus:outline-none"
                  />
                  <button
                    onClick={() => copyLink(inviteLink)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition text-sm font-medium ${
                      copied ? 'bg-green-600 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    }`}
                  >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>

              {/* Just the token */}
              <div>
                <p className="text-slate-400 text-xs mb-1">Or share just the token:</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inviteToken}
                    readOnly
                    className="flex-1 bg-[#0f172a] border border-slate-600 rounded-lg px-3 py-2 text-slate-300 text-sm font-mono focus:outline-none"
                  />
                  <button
                    onClick={() => copyLink(inviteToken)}
                    className="px-4 py-2 border border-slate-600 hover:border-slate-500 text-slate-300 hover:text-white rounded-lg transition text-sm"
                  >
                    <Copy size={16} />
                  </button>
                </div>
              </div>

              <button
                onClick={generateInviteLink}
                className="text-xs text-slate-500 hover:text-slate-400 transition"
              >
                Generate new link
              </button>
            </div>
          )}
        </div>

        {/* Members List */}
        <div className="bg-[#1e293b] rounded-xl border border-slate-700 p-6">
          <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
            <Users size={18} className="text-indigo-400" />
            Members ({workspace?.members?.length})
          </h2>

          <div className="space-y-2">
            {workspace?.members?.map((member) => {
              const config = roleConfig[member.role];
              const Icon = config.icon;
              return (
                <div
                  key={member.user._id}
                  className="flex items-center justify-between p-4 bg-[#0f172a] rounded-xl border border-slate-700 hover:border-slate-600 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold">
                        {member.user.name?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-white font-medium">{member.user.name}</p>
                      <p className="text-slate-500 text-xs">{member.user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${config.color} ${config.bg}`}>
                      <Icon size={12} />
                      {config.label}
                    </div>

                    {member.role !== 'owner' && (
                      <div className="flex items-center gap-2">
                        <select
                          value={member.role}
                          onChange={(e) => updateRole(member.user._id, e.target.value)}
                          className="bg-slate-700 border border-slate-600 text-slate-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-indigo-500"
                        >
                          <option value="admin">Admin</option>
                          <option value="member">Member</option>
                          <option value="viewer">Viewer</option>
                        </select>
                        <button
                          onClick={() => removeMember(member.user._id)}
                          className="text-xs text-red-400 hover:text-red-300 px-2 py-1.5 hover:bg-red-400/10 rounded-lg transition"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}