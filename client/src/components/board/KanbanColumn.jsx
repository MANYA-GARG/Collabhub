import { Droppable } from '@hello-pangea/dnd';
import { Plus } from 'lucide-react';
import TaskCard from './TaskCard';

export default function KanbanColumn({ column, tasks, onAddTask, onDeleteTask, onTaskClick }) {
  return (
    <div className="flex-shrink-0 w-72">
      {/* Column header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: column.color }}
          />
          <h3 className="text-white font-semibold text-sm">{column.name}</h3>
          <span className="bg-slate-700 text-slate-400 text-xs px-2 py-0.5 rounded-full">
            {tasks?.length || 0}
          </span>
        </div>
        <button
          onClick={() => onAddTask(column._id)}
          className="p-1 text-slate-500 hover:text-white hover:bg-slate-700 rounded transition"
        >
          <Plus size={16} />
        </button>
      </div>

      {/* Droppable area */}
      <Droppable droppableId={column._id.toString()}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`min-h-24 rounded-xl p-2 space-y-2 transition-colors ${
              snapshot.isDraggingOver
                ? 'bg-indigo-500/10 border border-dashed border-indigo-500/50'
                : 'bg-slate-800/50'
            }`}
          >
            {tasks?.map((task, index) => (
              <TaskCard
                key={task._id}
                task={task}
                index={index}
                onDelete={(taskId) => onDeleteTask(taskId, column._id.toString())}
                onClick={onTaskClick}
              />
            ))}
            {provided.placeholder}

            {/* Empty state */}
            {(!tasks || tasks.length === 0) && !snapshot.isDraggingOver && (
              <div className="text-center py-6">
                <p className="text-slate-600 text-xs">Drop tasks here</p>
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
}