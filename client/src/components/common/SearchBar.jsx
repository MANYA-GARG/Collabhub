import { useState, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import api from '../../utils/axios';
import { useNavigate } from 'react-router-dom';

export default function SearchBar({ projectId }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const searchRef = useRef(null);
  const navigate = useNavigate();

  // Debounced search
  useEffect(() => {
    if (!query.trim() || !projectId) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await api.get(`/projects/${projectId}/tasks/search?q=${query}`);
        setResults(res.data.tasks);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query, projectId]);

  // Close on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const priorityColors = {
    low: 'text-green-400',
    medium: 'text-yellow-400',
    high: 'text-orange-400',
    critical: 'text-red-400'
  };

  return (
    <div className="relative" ref={searchRef}>
      <div className="flex items-center gap-2 bg-[#0f172a] border border-slate-600 rounded-lg px-3 py-2 w-64 focus-within:border-indigo-500 transition">
        <Search size={16} className="text-slate-400 flex-shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="bg-transparent text-white text-sm placeholder-slate-500 focus:outline-none w-full"
          placeholder="Search tasks..."
        />
        {query && (
          <button
            onClick={() => { setQuery(''); setResults([]); }}
            className="text-slate-400 hover:text-white"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Results dropdown */}
      {isOpen && query && (
        <div className="absolute top-12 left-0 w-80 bg-[#1e293b] border border-slate-700 rounded-xl shadow-2xl z-50">
          {isLoading ? (
            <div className="px-4 py-3 text-slate-500 text-sm">Searching...</div>
          ) : results.length === 0 ? (
            <div className="px-4 py-3 text-slate-500 text-sm">No tasks found</div>
          ) : (
            results.map((task) => (
              <div
                key={task._id}
                onClick={() => {
                  setIsOpen(false);
                  setQuery('');
                }}
                className="px-4 py-3 hover:bg-slate-700/50 cursor-pointer border-b border-slate-700/50 last:border-0 transition"
              >
                <p className="text-white text-sm font-medium">{task.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-xs ${priorityColors[task.priority]}`}>
                    {task.priority}
                  </span>
                  {task.dueDate && (
                    <span className="text-slate-500 text-xs">
                      Due {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}