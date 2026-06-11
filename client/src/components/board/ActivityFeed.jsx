import { useEffect, useState } from 'react';
import api from '../../utils/axios';
import { Activity } from 'lucide-react';

export default function ActivityFeed({ projectId }) {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchActivity();
  }, [projectId]);

  const fetchActivity = async () => {
    try {
      const res = await api.get(`/projects/${projectId}/activity`);
      setLogs(res.data.logs);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const addLog = (log) => {
    setLogs(prev => [log, ...prev]);
  };

  // Expose addLog for socket events
  useEffect(() => {
    window.__addActivityLog = addLog;
    return () => { delete window.__addActivityLog; };
  }, []);

  return (
    <div className="w-72 flex-shrink-0">
      <div className="bg-[#1e293b] rounded-xl border border-slate-700 h-full">
        {/* Header */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-700">
          <Activity size={16} className="text-indigo-400" />
          <span className="text-white font-semibold text-sm">Activity Feed</span>
        </div>

        {/* Logs */}
        <div className="overflow-y-auto max-h-96 p-2">
          {isLoading ? (
            <p className="text-slate-500 text-sm p-2">Loading...</p>
          ) : logs.length === 0 ? (
            <p className="text-slate-500 text-sm p-2">No activity yet</p>
          ) : (
            logs.map((log) => (
              <div key={log._id} className="flex gap-3 p-2 hover:bg-slate-700/30 rounded-lg transition">
                {/* Avatar */}
                <div className="w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xs font-bold">
                    {log.actor?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-slate-300 text-xs">
                    <span className="text-white font-medium">{log.actor?.name}</span>
                    {' '}{log.action}
                  </p>
                  <p className="text-slate-500 text-xs mt-0.5">
                    {new Date(log.createdAt).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}