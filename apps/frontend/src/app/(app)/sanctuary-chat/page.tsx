'use client';
import React, { useState, useEffect, useRef } from 'react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { useAuthStore } from '../../../stores/authStore';
import { Users, Send, Shield, HeartHandshake, LogOut, Loader2, Sparkles } from 'lucide-react';

interface PeerMessage {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

export default function SanctuaryChatPage() {
  const token = useAuthStore(state => state.token);
  const userId = useAuthStore(state => state.userId);

  const [emotionTag, setEmotionTag] = useState('seeking-quiet-connection');
  const [status, setStatus] = useState<'idle' | 'waiting' | 'connected'>('idle');
  const [connectionId, setConnectionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<PeerMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const emotionsList = [
    { tag: 'seeking-quiet-connection', label: 'Seeking Quiet Presence' },
    { tag: 'anxious-thoughts', label: 'Overwhelmed / Anxious' },
    { tag: 'grief-loss', label: 'Grief & Healing' },
    { tag: 'lonely', label: 'Lonely / Needing Listener' },
    { tag: 'burnout', label: 'Burnout & Exhaustion' }
  ];

  const checkActiveSession = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/v1/connections/active', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data && data.status && data.status !== 'none') {
        setStatus(data.status);
        setConnectionId(data.connection_id);
        if (data.messages) {
          setMessages(data.messages);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) checkActiveSession();
  }, [token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Poll active session status every 3 seconds if waiting or connected
  useEffect(() => {
    if (status === 'idle') return;
    const interval = setInterval(() => {
      checkActiveSession();
    }, 3000);
    return () => clearInterval(interval);
  }, [status, token]);

  const handleStartMatching = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/api/v1/connections/match', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ emotion_tag: emotionTag })
      });
      const data = await res.json();
      if (res.ok) {
        setStatus(data.status);
        setConnectionId(data.connection_id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !connectionId) return;

    const currentMsg = input;
    setInput('');

    try {
      const res = await fetch('http://localhost:8000/api/v1/connections/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ connection_id: connectionId, content: currentMsg })
      });
      if (res.ok) {
        checkActiveSession();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEndSession = async () => {
    if (!connectionId) return;
    try {
      await fetch('http://localhost:8000/api/v1/connections/end', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ connection_id: connectionId })
      });
      setStatus('idle');
      setConnectionId(null);
      setMessages([]);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 flex-1 flex flex-col justify-between max-h-[85vh]">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-light flex items-center gap-2">
            <HeartHandshake className="w-6 h-6 text-purple-400" />
            Anonymous Peer Sanctuary
          </h2>
          <p className="text-xs text-gray-400 font-light mt-1">
            Safe 1-on-1 private connection with another human seeking presence and mutual care. No names, no social metrics.
          </p>
        </div>
        {status !== 'idle' && (
          <button 
            onClick={handleEndSession}
            className="px-4 py-2 rounded-full glass border border-rose-500/20 text-rose-300 text-xs hover:bg-rose-500/10 flex items-center space-x-2 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Leave Session</span>
          </button>
        )}
      </div>

      {/* Idle State — Select Emotional Focus */}
      {status === 'idle' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 max-w-xl mx-auto py-8">
          <div className="w-16 h-16 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
            <Users className="w-8 h-8 text-purple-400" />
          </div>
          <div>
            <h3 className="text-xl font-light mb-2">Connect Anonymously for Mutual Care</h3>
            <p className="text-sm text-gray-400 font-light leading-relaxed">
              Select what you are holding in your heart today. We will pair you privately with a quiet peer listener.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            {emotionsList.map(e => (
              <button
                key={e.tag}
                onClick={() => setEmotionTag(e.tag)}
                className={`p-4 rounded-2xl border text-left text-xs font-light transition-all ${
                  emotionTag === e.tag
                    ? 'bg-purple-600/20 border-purple-500/50 text-purple-200'
                    : 'glass text-gray-400 border-transparent hover:border-white/10'
                }`}
              >
                <div className="font-normal text-sm mb-1">{e.label}</div>
                <div className="text-[11px] text-gray-500">Anonymous 1-on-1 room</div>
              </button>
            ))}
          </div>

          <button
            onClick={handleStartMatching}
            disabled={loading}
            className="w-full py-4 rounded-full bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium tracking-wide shadow-lg shadow-purple-500/10 transition-all flex items-center justify-center space-x-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Shield className="w-4 h-4" />
                <span>Enter Sanctuary Peer Room</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Waiting State */}
      {status === 'waiting' && (
        <GlassCard className="flex-1 flex flex-col items-center justify-center text-center space-y-6 my-auto py-16">
          <div className="w-16 h-16 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center animate-pulse">
            <Sparkles className="w-8 h-8 text-purple-300" />
          </div>
          <div>
            <h3 className="text-xl font-light mb-2">Waiting for a Quiet Peer...</h3>
            <p className="text-xs text-gray-400 font-light max-w-sm">
              We are connecting you with a peer who shares the intention of peaceful, non-judgmental presence.
            </p>
          </div>
        </GlassCard>
      )}

      {/* Connected State — Chat */}
      {status === 'connected' && (
        <div className="flex-1 flex flex-col justify-between overflow-hidden space-y-4">
          <div className="flex items-center justify-between px-4 py-2 rounded-2xl glass border border-emerald-500/20 text-xs font-light text-emerald-300">
            <span className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Connected with Anonymous Peer</span>
            </span>
            <span className="text-gray-500 text-[11px] flex items-center gap-1">
              <Shield className="w-3 h-3 text-purple-400" /> AES-256 Encrypted
            </span>
          </div>

          {/* Messages window */}
          <div className="flex-1 overflow-y-auto pr-2 space-y-4 max-h-[55vh]">
            {messages.length === 0 ? (
              <div className="text-center py-16 text-gray-500 text-xs font-light">
                Connected. Send a warm hello to open the room.
              </div>
            ) : (
              messages.map(m => {
                const isMe = m.sender_id === userId;
                return (
                  <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-md p-4 rounded-3xl text-sm font-light leading-relaxed ${
                        isMe
                          ? 'bg-purple-600/30 text-purple-100 rounded-br-none border border-purple-500/20'
                          : 'glass text-gray-200 rounded-bl-none'
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <form onSubmit={handleSendMessage} className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Share a gentle reflection..."
              className="w-full glass-input px-6 py-[18px] rounded-full pr-16 text-sm font-light"
            />
            <button
              type="submit"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500/30 flex items-center justify-center text-purple-300 transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
