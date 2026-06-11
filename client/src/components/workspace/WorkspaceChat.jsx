import { useEffect, useState, useRef } from 'react';
import { Send, MessageCircle, Minus } from 'lucide-react';
import { io } from 'socket.io-client';
import api from '../../utils/axios';
import useAuthStore from '../../store/authStore';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export default function WorkspaceChat({ workspaceId, isCollapsed, onToggle }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [unread, setUnread] = useState(0);
  const socketRef = useRef(null);
  const bottomRef = useRef(null);
  const { user } = useAuthStore();

  useEffect(() => {
    if (!workspaceId) return;
    fetchMessages();
    setupSocket();
    return () => {
      socketRef.current?.emit('leave-workspace', { workspaceId });
      socketRef.current?.disconnect();
    };
  }, [workspaceId]);

  useEffect(() => {
    if (!isCollapsed) {
      setUnread(0);
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [isCollapsed, messages]);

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
      if (isCollapsed) setUnread(prev => prev + 1);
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

  if (isCollapsed) {
    return (
      <button
        onClick={onToggle}
        className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-2xl flex items-center justify-center transition z-50"
      >
        <MessageCircle size={24} />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center font-bold">
            {unread}
          </span>
        )}
      </button>
    );
  }

  return (
    <div className="w-72 flex-shrink-0 flex flex-col bg-[#1e293b] border border-slate-700 rounded-xl overflow-hidden" style={{ height: 'calc(100vh - 140px)' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 bg-indigo-600/10">
        <div className="flex items-center gap-2">
          <MessageCircle size={16} className="text-indigo-400" />
          <span className="text-white font-semibold text-sm">Team Chat</span>
        </div>
        <button
          onClick={onToggle}
          className="text-slate-400 hover:text-white transition p-1 hover:bg-slate-700 rounded"
        >
          <Minus size={16} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {isLoading ? (
          <p className="text-slate-500 text-sm text-center mt-8">Loading...</p>
        ) : messages.length === 0 ? (
          <div className="text-center mt-8">
            <MessageCircle size={32} className="text-slate-600 mx-auto mb-2" />
            <p className="text-slate-500 text-sm">No messages yet</p>
            <p className="text-slate-600 text-xs">Say hello to your team! 👋</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender?._id === user?._id ||
              msg.sender?._id?.toString() === user?._id?.toString();
            return (
              <div key={msg._id} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : ''}`}>
                <div className="w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0 self-end">
                  <span className="text-white text-xs font-bold">
                    {msg.sender?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className={`max-w-[75%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  {!isMe && (
                    <span className="text-slate-500 text-xs mb-1 px-1">{msg.sender?.name}</span>
                  )}
                  <div className={`px-3 py-2 rounded-2xl text-sm break-words ${
                    isMe
                      ? 'bg-indigo-600 text-white rounded-br-sm'
                      : 'bg-slate-700 text-slate-200 rounded-bl-sm'
                  }`}>
                    {msg.text}
                  </div>
                  <span className="text-slate-600 text-xs mt-1 px-1">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })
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
            placeholder="Message team..."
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