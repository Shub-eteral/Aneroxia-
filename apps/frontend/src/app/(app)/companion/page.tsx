'use client';
import React, { useState, useEffect, useRef } from 'react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { CompanionAvatar } from '../../../components/companion/CompanionAvatar';
import { Send, Sparkles } from 'lucide-react';
import { VoiceReflectionPlayer } from '../../../components/voice/VoiceReflectionPlayer';
import { useAuthStore } from '../../../stores/authStore';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function CompanionPage() {

  const token = useAuthStore(state => state.token);
  const userName = useAuthStore(state => state.userName);
  
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: `Hello ${userName || 'Friend'}, I'm here to understand you. What would you like to reflect on today?` }
  ]);
  const [input, setInput] = useState('');
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [companionState, setCompanionState] = useState<'idle' | 'listening' | 'responding'>('idle');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, companionState]);

  useEffect(() => {
    if (!token) return;
    const socket = new WebSocket(`ws://localhost:8000/ws/${token}`);
    
    socket.onopen = () => {
      console.log('Connected to companion server.');
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'status' && data.value === 'typing') {
        setCompanionState('responding');
        // Add empty assistant bubble for streaming text
        setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);
      } else if (data.type === 'text') {
        setMessages((prev) => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          if (last && last.role === 'assistant') {
            last.content += data.value;
          }
          return updated;
        });
      } else if (data.type === 'done') {
        setCompanionState('idle');
      }
    };

    setWs(socket);
    return () => socket.close();
  }, [token]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !ws) return;

    // Send user message
    setMessages((prev) => [...prev, { role: 'user', content: input }]);
    ws.send(JSON.stringify({ type: 'companion_chat', content: input }));
    setInput('');
    setCompanionState('listening');
  };

  const handleVoiceTranscribe = (transcribedText: string) => {
    setInput(transcribedText);
  };

  return (
    <div className="flex-1 flex flex-col justify-between max-h-[85vh]">
      {/* Top Profile Header */}
      <div className="flex items-center space-x-6 mb-8">
        <CompanionAvatar state={companionState} />
        <div>
          <h2 className="text-xl font-light">Serenity</h2>
          <p className="text-xs text-gray-400 font-light flex items-center mt-1">
            <Sparkles className="w-3.5 h-3.5 text-purple-400 mr-1.5" />
            AI emotional companion • Listening style: Gentle
          </p>
        </div>
      </div>

      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto mb-6 pr-2 space-y-4">
        {messages.map((m, idx) => (
          <div 
            key={idx} 
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-md p-4 rounded-3xl text-sm font-light leading-relaxed ${
                m.role === 'user'
                  ? 'bg-purple-600/30 text-purple-100 rounded-br-none border border-purple-500/20'
                  : 'glass text-gray-200 rounded-bl-none'
              }`}
            >
              {m.content || <span className="animate-pulse">Thinking...</span>}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Input Form with Voice Button */}
      <form onSubmit={handleSend} className="relative flex items-center gap-3">
        <VoiceReflectionPlayer onTranscribe={handleVoiceTranscribe} />
        <div className="relative flex-1">
          <input 
            type="text" 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            placeholder="Speak or type from the heart..." 
            className="w-full glass-input px-6 py-[18px] rounded-full pr-16 text-sm font-light"
          />
          <button 
            type="submit" 
            className="absolute right-3.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500/30 flex items-center justify-center text-purple-300 transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}