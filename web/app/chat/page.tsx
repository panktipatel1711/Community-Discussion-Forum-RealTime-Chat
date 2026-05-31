'use client';
import React, { useEffect, useState, useRef } from 'react';
import { useSocket } from '../../context/SocketContext';

interface Message {
  id: string;
  content: string;
  username: string; // Unified naming breakdown to sync seamlessly with backend emitter
  createdAt: string;
}

export default function Page() {
  const { socket } = useSocket();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [activeTyping, setActiveTyping] = useState<string[]>([]);
  const chatRoomId = 'general-lounge';
  const myUsername = useRef('Developer_User'); 
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!socket) return;

    // Trigger explicit room alignment sequence
    socket.emit('room:join', chatRoomId);

    socket.on('message:new', (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('typing:status', (data: { username: string; isTyping: boolean }) => {
      if (data.username === myUsername.current) return;
      setActiveTyping((prev) => 
        data.isTyping 
          ? [...prev, data.username].filter((v, i, a) => a.indexOf(v) === i) 
          : prev.filter((u) => u !== data.username)
      );
    });

    return () => {
      socket.off('message:new');
      socket.off('typing:status');
    };
  }, [socket]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socket) return;

    socket.emit('message:send', {
      room: chatRoomId,
      content: input,
      username: myUsername.current
    });
    
    socket.emit('typing:stop', { room: chatRoomId, username: myUsername.current });
    setInput('');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    if (!socket) return;

    socket.emit('typing:start', { room: chatRoomId, username: myUsername.current });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing:stop', { room: chatRoomId, username: myUsername.current });
    }, 2000);
  };

  return (
    <div className="flex flex-col h-[600px] w-full max-w-2xl mx-auto border border-slate-200 rounded-xl bg-white shadow-md overflow-hidden">
      <div className="bg-slate-900 text-white px-6 py-4 font-semibold flex items-center justify-between">
        <span># {chatRoomId}</span>
        <span className="text-xs bg-emerald-500 text-white px-2 py-0.5 rounded-full animate-pulse">Live</span>
      </div>

      <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50">
        {messages.map((msg) => (
          <div key={msg.id} className="flex flex-col bg-white p-3 rounded-lg border border-slate-100 shadow-sm max-w-[85%]">
            <span className="text-xs font-bold text-indigo-600 mb-1">{msg.username}</span>
            <p className="text-sm text-slate-800">{msg.content}</p>
          </div>
        ))}
      </div>

      {activeTyping.length > 0 && (
        <div className="px-6 py-1 text-xs text-slate-400 italic bg-slate-50">
          {activeTyping.join(', ')} {activeTyping.length === 1 ? 'is' : 'are'} typing...
        </div>
      )}

      <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 bg-white flex gap-3">
        <input
          type="text"
          value={input}
          onChange={handleInputChange}
          placeholder="Type your message here..."
          className="flex-1 border border-slate-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-900"
        />
        <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors">
          Send
        </button>
      </form>
    </div>
  );
}