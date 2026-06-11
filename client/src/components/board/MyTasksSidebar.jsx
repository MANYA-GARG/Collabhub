import { useEffect, useState } from 'react';
import { CheckCircle, Clock, AlertCircle, Circle } from 'lucide-react';
import api from '../../utils/axios';
import useAuthStore from '../../store/authStore';

const priorityColors = {
  low: 'text-green-400 bg-green-400/10',
  medium: 'text-yellow-400 bg-yellow-400/10',
  high: 'text-orange-400 bg-orange-400/10',
  critical: 'text-red-400 bg-red-400/10'
};

export default function MyTasksSidebar({ projectId, onTaskClick, tasks }) {
  const { user } = useAuthStore();

  // Filter tasks assigned to current user
  const myTasks = Object.values(tasks)
    .flat()
    .filter(task =>
      task.assignees?.some(a =>
        (a._id || a) === user?._id ||
        a._id?.toString() === user?._id?.toString()
      )
    );

  const overdueTasks = myTasks.filter(t =>
    t.dueDate && new Date(t.dueDate) < new Date()
  );

  const dueSoonTasks = myTasks.filter(t => {
    if (!t.dueDate) return false;
    const due = new Date(t.dueDate);
    const now = new Date();
    const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    return due >= now && due <= in24h;
  });

  return (
    <div className="w-64 flex-shrink-0 flex flex-col gap-3">

      {/* My Tasks Header */}
      <div className="bg-[#1e293b] rounded-xl border border-slate-700 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-700 bg-indigo-600/10">
          <h3 className="text-white font-semibold text-sm flex items-center gap-2">
            <Circle size={16} className="text-indigo-400" />
            My Tasks
            <span className="ml-auto bg-indigo-600 text-white text-xs px-2 py-0.5 rounded-full">
              {myTasks.length}
            </span>
          </h3>
        </div>

        {/* Overdue Alert */}
        {overdueTasks.length > 0 && (
          <div className="px-3 py-2 bg-red-500/10 border-b border-red-500/20 flex items-center gap-2">
            <AlertCircle size={14} className="text-red-400" />
            <span className="text-red-400 text-xs font-medium">
              {overdueTasks.length} overdue!
            </span>
          </div>
        )}

        {/* Due Soon Alert */}
        {dueSoonTasks.length > 0 && (
          <div className="px-3 py-2 bg-yellow-500/10 border-b border-yellow-500/20 flex items-center gap-2">
            <Clock size={14} className="text-yellow-400" />
            <span className="text-yellow-400 text-xs font-medium">
              {dueSoonTasks.length} due soon
            </span>
          </div>
        )}

        {/* Task List */}
        <div className="max-h-64 overflow-y-auto">
          {myTasks.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <CheckCircle size={24} className="text-slate-600 mx-auto mb-2" />
              <p className="text-slate-500 text-xs">No tasks assigned to you</p>
            </div>
          ) : (
            myTasks.map(task => {
              const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();
              return (
                <div
                  key={task._id}
                  onClick={() => onTaskClick(task)}
                  className="px-3 py-3 border-b border-slate-700/50 last:border-0 hover:bg-slate-700/30 cursor-pointer transition"
                >
                  <div className="flex items-start gap-2">
                    <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${isOverdue ? 'bg-red-400' : 'bg-indigo-400'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-xs font-medium truncate">{task.title}</p>
                      {task.dueDate && (
                        <p className={`text-xs mt-0.5 flex items-center gap-1 ${isOverdue ? 'text-red-400' : 'text-slate-500'}`}>
                          <Clock size={10} />
                          {isOverdue ? 'Overdue: ' : 'Due: '}
                          {new Date(task.dueDate).toLocaleDateString()}
                        </p>
                      )}
                      <span className={`inline-block text-xs px-1.5 py-0.5 rounded mt-1 ${priorityColors[task.priority]}`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="bg-[#1e293b] rounded-xl border border-slate-700 p-4">
        <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">
          Board Stats
        </h3>
        <div className="space-y-2">
          {Object.entries(tasks).map(([colId, colTasks]) => (
            colTasks.length > 0 && (
              <div key={colId} className="flex items-center justify-between">
                <span className="text-slate-400 text-xs truncate">
                  {colTasks[0]?.columnName || colId.slice(-4)}
                </span>
                <span className="text-white text-xs font-bold bg-slate-700 px-2 py-0.5 rounded-full">
                  {colTasks.length}
                </span>
              </div>
            )
          ))}
        </div>
      </div>
    </div>
  );
}