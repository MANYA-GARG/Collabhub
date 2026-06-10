import { Draggable } from '@hello-pangea/dnd';
import { Calendar, User, Trash2, AlertCircle } from 'lucide-react';

const priorityColors = {
  low: 'bg-green-500/20 text-green-400 border-green-500/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  critical: 'bg-red-500/20 text-red-400 border-red-500/30'
};

export default function TaskCard({ task, index, onDelete, onClick }) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();

  const completedItems = task.checklist?.filter(i => i.completed).length || 0;
  const totalItems = task.checklist?.length || 0;

  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onClick(task)}
          className={`bg-[#0f172a] rounded-xl p-4 border cursor-pointer group transition-all ${
            snapshot.isDragging
              ? 'border-indigo-500 shadow-lg shadow-indigo-500/20 rotate-2'
              : 'border-slate-700 hover:border-slate-500'
          }`}
        >
          {/* Priority badge */}
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${priorityColors[task.priority]}`}>
              {task.priority}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(task._id); }}
              className="opacity-0 group-hover:opacity-100 p-1 text-slate-600 hover:text-red-400 transition"
            >
              <Trash2 size={14} />
            </button>
          </div>

          {/* Title */}
          <h4 className="text-white text-sm font-medium mb-2 line-clamp-2">
            {task.title}
          </h4>

          {/* Description */}
          {task.description && (
            <p className="text-slate-500 text-xs mb-3 line-clamp-2">
              {task.description}
            </p>
          )}

          {/* Checklist progress */}
          {totalItems > 0 && (
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-500 text-xs">{completedItems}/{totalItems}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-1">
                <div
                  className="bg-indigo-500 h-1 rounded-full transition-all"
                  style={{ width: `${(completedItems / totalItems) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between mt-2">
            {/* Due date */}
            {task.dueDate && (
              <div className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-red-400' : 'text-slate-500'}`}>
                {isOverdue && <AlertCircle size={12} />}
                <Calendar size={12} />
                <span>{new Date(task.dueDate).toLocaleDateString()}</span>
              </div>
            )}

            {/* Assignees */}
            {task.assignees?.length > 0 && (
              <div className="flex -space-x-2">
                {task.assignees.slice(0, 3).map((assignee, i) => (
                  <div
                    key={i}
                    className="w-6 h-6 bg-indigo-600 rounded-full border border-slate-800 flex items-center justify-center"
                    title={assignee.name}
                  >
                    <span className="text-white text-xs">
                      {assignee.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}