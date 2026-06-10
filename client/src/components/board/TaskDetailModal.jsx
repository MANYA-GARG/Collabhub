import { useState, useEffect } from 'react';
import { X, Calendar, Flag, Check, Plus, Trash2, Send } from 'lucide-react';
import api from '../../utils/axios';
import toast from 'react-hot-toast';

const priorityColors = {
  low: 'text-green-400',
  medium: 'text-yellow-400',
  high: 'text-orange-400',
  critical: 'text-red-400'
};

export default function TaskDetailModal({ task, projectId, onClose, onUpdate }) {
  const [taskData, setTaskData] = useState(task);
  const [comment, setComment] = useState('');
  const [newCheckItem, setNewCheckItem] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isAddingCheck, setIsAddingCheck] = useState(false);

  // Update task field
  const updateField = async (field, value) => {
    try {
      const res = await api.patch(
        `/projects/${projectId}/tasks/${taskData._id}`,
        { [field]: value, version: taskData.version }
      );
      setTaskData(res.data.task);
      if (onUpdate) onUpdate(res.data.task);
    } catch (error) {
      if (error.response?.status === 409) {
        toast.error('Task was updated by someone else. Refreshing...');
      } else {
        toast.error('Failed to update task');
      }
    }
  };

  // Add checklist item
  const addChecklistItem = async (e) => {
    e.preventDefault();
    if (!newCheckItem.trim()) return;

    try {
      const updatedChecklist = [
        ...(taskData.checklist || []),
        { text: newCheckItem, completed: false }
      ];
      await updateField('checklist', updatedChecklist);
      setNewCheckItem('');
      setIsAddingCheck(false);
    } catch (error) {
      toast.error('Failed to add checklist item');
    }
  };

  // Toggle checklist item
  const toggleCheckItem = async (itemId) => {
    try {
      const res = await api.patch(
        `/projects/${projectId}/tasks/${taskData._id}/checklist/${itemId}`
      );
      setTaskData(res.data.task);
    } catch (error) {
      toast.error('Failed to update checklist');
    }
  };

  // Add comment
  const addComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setIsSubmittingComment(true);

    try {
      const res = await api.post(
        `/projects/${projectId}/tasks/${taskData._id}/comments`,
        { text: comment }
      );
      setTaskData(prev => ({
        ...prev,
        comments: [...(prev.comments || []), res.data.comment]
      }));
      setComment('');
    } catch (error) {
      toast.error('Failed to add comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const completedCount = taskData.checklist?.filter(i => i.completed).length || 0;
  const totalCount = taskData.checklist?.length || 0;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1e293b] rounded-2xl w-full max-w-2xl border border-slate-700 shadow-2xl max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-slate-700">
          <div className="flex-1 pr-4">
            <input
              className="w-full bg-transparent text-white font-bold text-xl focus:outline-none border-b border-transparent hover:border-slate-600 focus:border-indigo-500 pb-1 transition"
              value={taskData.title}
              onChange={(e) => setTaskData({ ...taskData, title: e.target.value })}
              onBlur={(e) => updateField('title', e.target.value)}
            />
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition flex-shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">

          {/* Meta info */}
          <div className="grid grid-cols-2 gap-4">
            {/* Priority */}
            <div>
              <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider block mb-2">
                Priority
              </label>
              <select
                value={taskData.priority}
                onChange={(e) => {
                  setTaskData({ ...taskData, priority: e.target.value });
                  updateField('priority', e.target.value);
                }}
                className={`bg-[#0f172a] border border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 transition w-full ${priorityColors[taskData.priority]}`}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            {/* Due date */}
            <div>
              <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider block mb-2">
                Due Date
              </label>
              <input
                type="date"
                value={taskData.dueDate ? new Date(taskData.dueDate).toISOString().split('T')[0] : ''}
                onChange={(e) => {
                  setTaskData({ ...taskData, dueDate: e.target.value });
                  updateField('dueDate', e.target.value);
                }}
                className="bg-[#0f172a] border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 transition w-full"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider block mb-2">
              Description
            </label>
            <textarea
              value={taskData.description || ''}
              onChange={(e) => setTaskData({ ...taskData, description: e.target.value })}
              onBlur={(e) => updateField('description', e.target.value)}
              className="w-full bg-[#0f172a] border border-slate-600 rounded-lg px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition resize-none"
              placeholder="Add a description..."
              rows={3}
            />
          </div>

          {/* Checklist */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                Checklist {totalCount > 0 && `(${completedCount}/${totalCount})`}
              </label>
              <button
                onClick={() => setIsAddingCheck(!isAddingCheck)}
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <Plus size={14} /> Add item
              </button>
            </div>

            {/* Progress bar */}
            {totalCount > 0 && (
              <div className="w-full bg-slate-700 rounded-full h-1.5 mb-3">
                <div
                  className="bg-indigo-500 h-1.5 rounded-full transition-all"
                  style={{ width: `${totalCount ? (completedCount / totalCount) * 100 : 0}%` }}
                />
              </div>
            )}

            {/* Checklist items */}
            <div className="space-y-2">
              {taskData.checklist?.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center gap-3 group"
                >
                  <button
                    onClick={() => toggleCheckItem(item._id)}
                    className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 transition ${
                      item.completed
                        ? 'bg-indigo-600 border-indigo-600'
                        : 'border-slate-600 hover:border-indigo-500'
                    }`}
                  >
                    {item.completed && <Check size={12} className="text-white" />}
                  </button>
                  <span className={`text-sm flex-1 ${item.completed ? 'line-through text-slate-500' : 'text-slate-300'}`}>
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            {/* Add checklist item */}
            {isAddingCheck && (
              <form onSubmit={addChecklistItem} className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={newCheckItem}
                  onChange={(e) => setNewCheckItem(e.target.value)}
                  className="flex-1 bg-[#0f172a] border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="Add checklist item..."
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm transition"
                >
                  Add
                </button>
              </form>
            )}
          </div>

          {/* Comments */}
          <div>
            <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider block mb-3">
              Comments ({taskData.comments?.length || 0})
            </label>

            {/* Comment list */}
            <div className="space-y-3 mb-4">
              {taskData.comments?.length === 0 && (
                <p className="text-slate-600 text-sm">No comments yet</p>
              )}
              {taskData.comments?.map((c, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-bold">
                      {c.user?.name?.charAt(0).toUpperCase() || 'U'}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white text-sm font-medium">
                        {c.user?.name || 'User'}
                      </span>
                      <span className="text-slate-500 text-xs">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-slate-300 text-sm bg-[#0f172a] rounded-lg px-3 py-2">
                      {c.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Add comment */}
            <form onSubmit={addComment} className="flex gap-2">
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="flex-1 bg-[#0f172a] border border-slate-600 rounded-lg px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
                placeholder="Write a comment..."
              />
              <button
                type="submit"
                disabled={isSubmittingComment || !comment.trim()}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg transition"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}