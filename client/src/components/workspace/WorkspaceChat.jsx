import { useEffect, useState, useRef } from 'react';
import { Send, X, MessageCircle } from 'lucide-react';
import { io } from 'socket.io-client';
import api from '../../utils/axios';
import useAuthStore from '../../store/authStore';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export default function WorkspaceChat({ workspaceId, onClose }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const socketRef = useRef(null);
  const bottomRef = useRef(null);
  const { user } = useAuthStore();

  useEffect(() => {
    fetchMessages();
    setupSocket();
    return () => {
      socketRef.current?.emit('leave-workspace', { workspaceId });
      socketRef.current?.disconnect();
    };
  }, [workspaceId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await api.get(`/workspaces/${workspaceId}/chat`);
      setMessages(res.data.messages);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const setupSocket = () => {
    socketRef.current = io(SOCKET_URL, { withCredentials: true });
    socketRef.current.emit('join-workspace', { workspaceId });
    socketRef.current.on('new-message', ({ message }) => {
      setMessages(prev => [...prev, message]);
    });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      await api.post(`/workspaces/${workspaceId}/chat`, { text });
      setText('');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 w-80 bg-[#1e293b] border border-slate-700 rounded-2xl shadow-2xl z-50 flex flex-col" style={{ height: '450px' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <MessageCircle size={18} className="text-indigo-400" />
          <span className="text-white font-semibold text-sm">Team Chat</span>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white transition"
        >
          <X size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {isLoading ? (
          <p className="text-slate-500 text-sm text-center">Loading...</p>
        ) : messages.length === 0 ? (
          <p className="text-slate-500 text-sm text-center mt-8">
            No messages yet. Say hello! 👋
          </p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg._id}
              className={`flex gap-2 ${msg.sender?._id === user?._id ? 'flex-row-reverse' : ''}`}
            >
              <div className="w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-bold">
                  {msg.sender?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className={`max-w-[70%] ${msg.sender?._id === user?._id ? 'items-end' : 'items-start'} flex flex-col`}>
                <span className="text-slate-500 text-xs mb-1">
                  {msg.sender?.name}
                </span>
                <div className={`px-3 py-2 rounded-2xl text-sm ${
                  msg.sender?._id === user?._id
                    ? 'bg-indigo-600 text-white rounded-tr-sm'
                    : 'bg-slate-700 text-slate-200 rounded-tl-sm'
                }`}>
                  {msg.text}
                </div>
                <span className="text-slate-600 text-xs mt-1">
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-3 border-t border-slate-700">
        <div className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="flex-1 bg-[#0f172a] border border-slate-600 rounded-xl px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            placeholder="Type a message..."
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="p-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl transition"
          >
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}