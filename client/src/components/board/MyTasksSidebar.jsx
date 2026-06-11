import { CheckCircle, Clock, AlertCircle, Circle, Check } from 'lucide-react';
import api from '../../utils/axios';
import useAuthStore from '../../store/authStore';

const priorityColors = {
  low: 'text-green-400 bg-green-400/10 border-green-400/20',
  medium: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  high: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
  critical: 'text-red-400 bg-red-400/10 border-red-400/20'
};

export default function MyTasksSidebar({ projectId, onTaskClick, tasks, columns, onTaskDone }) {
  const { user } = useAuthStore();

  // Flatten all tasks and filter assigned to me
  const myTasks = Object.values(tasks)
    .flat()
    .filter(task =>
      task.assignees?.some(a =>
        a._id?.toString() === user?._id?.toString() ||
        a?.toString() === user?._id?.toString()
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

  // Get column name from columns array
  const getColumnName = (columnId) => {
    const col = columns?.find(c => c._id?.toString() === columnId?.toString());
    return col?.name || 'Unknown';
  };

  // Get column color
  const getColumnColor = (columnId) => {
    const col = columns?.find(c => c._id?.toString() === columnId?.toString());
    return col?.color || '#6366f1';
  };

  // Check if task is in Done column
  const isDoneColumn = (columnId) => {
    const col = columns?.find(c => c._id?.toString() === columnId?.toString());
    return col?.name?.toLowerCase() === 'done';
  };

  return (
    <div className="w-64 flex-shrink-0 flex flex-col gap-3">

      {/* My Tasks Card */}
      <div className="bg-[#1e293b] rounded-xl border border-slate-700 overflow-hidden">

        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-700 bg-indigo-600/10">
          <h3 className="text-white font-semibold text-sm flex items-center gap-2">
            <Circle size={16} className="text-indigo-400" />
            My Tasks
            <span className="ml-auto bg-indigo-600 text-white text-xs px-2 py-0.5 rounded-full">
              {myTasks.length}
            </span>
          </h3>
        </div>

        {/* Alert badges */}
        {overdueTasks.length > 0 && (
          <div className="px-3 py-2 bg-red-500/10 border-b border-red-500/20 flex items-center gap-2">
            <AlertCircle size={14} className="text-red-400" />
            <span className="text-red-400 text-xs font-medium">
              {overdueTasks.length} task{overdueTasks.length > 1 ? 's' : ''} overdue!
            </span>
          </div>
        )}

        {dueSoonTasks.length > 0 && (
          <div className="px-3 py-2 bg-yellow-500/10 border-b border-yellow-500/20 flex items-center gap-2">
            <Clock size={14} className="text-yellow-400" />
            <span className="text-yellow-400 text-xs font-medium">
              {dueSoonTasks.length} due in 24 hours
            </span>
          </div>
        )}

        {/* Task list */}
        <div className="max-h-72 overflow-y-auto divide-y divide-slate-700/50">
          {myTasks.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <CheckCircle size={28} className="text-slate-600 mx-auto mb-2" />
              <p className="text-slate-500 text-xs font-medium">No tasks assigned to you</p>
              <p className="text-slate-600 text-xs mt-1">Ask your team lead to assign tasks</p>
            </div>
          ) : (
            myTasks.map(task => {
              const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();
              const isDone = isDoneColumn(task.columnId);

              return (
                <div
                  key={task._id}
                  className={`p-3 hover:bg-slate-700/30 transition ${isDone ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-start gap-2">
                    {/* Mark as done button */}
                    <button
                      onClick={() => onTaskDone(task)}
                      className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition ${
                        isDone
                          ? 'bg-green-500 border-green-500'
                          : 'border-slate-500 hover:border-green-400'
                      }`}
                      title={isDone ? 'Already done' : 'Mark as done'}
                    >
                      {isDone && <Check size={10} className="text-white" />}
                    </button>

                    {/* Task info */}
                    <div
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={() => onTaskClick(task)}
                    >
                      <p className={`text-xs font-medium truncate ${isDone ? 'line-through text-slate-500' : 'text-white'}`}>
                        {task.title}
                      </p>

                      {/* Column badge */}
                      <div className="flex items-center gap-1 mt-1">
                        <div
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: getColumnColor(task.columnId) }}
                        />
                        <span className="text-slate-500 text-xs truncate">
                          {getColumnName(task.columnId)}
                        </span>
                      </div>

                      {/* Due date */}
                      {task.dueDate && (
                        <p className={`text-xs mt-1 flex items-center gap-1 ${
                          isOverdue ? 'text-red-400' : 'text-slate-500'
                        }`}>
                          <Clock size={10} />
                          {isOverdue ? 'Overdue: ' : 'Due: '}
                          {new Date(task.dueDate).toLocaleDateString()}
                        </p>
                      )}

                      {/* Priority */}
                      <span className={`inline-block text-xs px-1.5 py-0.5 rounded border mt-1.5 ${priorityColors[task.priority]}`}>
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

      {/* Board Stats — Fixed */}
      <div className="bg-[#1e293b] rounded-xl border border-slate-700 p-4">
        <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">
          Board Stats
        </h3>

        {columns?.length === 0 ? (
          <p className="text-slate-600 text-xs">No columns yet</p>
        ) : (
          <div className="space-y-2">
            {columns?.map(col => {
              const count = tasks[col._id?.toString()]?.length || 0;
              const total = Object.values(tasks).flat().length;
              const percentage = total > 0 ? (count / total) * 100 : 0;

              return (
                <div key={col._id}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: col.color }}
                      />
                      <span className="text-slate-300 text-xs">{col.name}</span>
                    </div>
                    <span className="text-white text-xs font-bold">{count}</span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-slate-700 rounded-full h-1">
                    <div
                      className="h-1 rounded-full transition-all"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: col.color
                      }}
                    />
                  </div>
                </div>
              );
            })}

            {/* Total */}
            <div className="pt-2 border-t border-slate-700 flex items-center justify-between">
              <span className="text-slate-400 text-xs">Total tasks</span>
              <span className="text-white text-xs font-bold">
                {Object.values(tasks).flat().length}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}