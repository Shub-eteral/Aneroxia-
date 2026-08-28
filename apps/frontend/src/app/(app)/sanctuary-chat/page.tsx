'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { useAuthStore } from '../../../stores/authStore';
import { Users, Send, Shield, HeartHandshake, LogOut, Loader2, Sparkles, Crown, Check, X } from 'lucide-react';

interface PeerMessage {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

interface SubscriptionStatus {
  tier: 'free' | 'pro';
  is_unlimited: boolean;
  weekly_limit: number | null;
  used_this_week: number;
  remaining_this_week: number;
  expires_at?: string;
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
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const emotionsList = [
    { tag: 'seeking-quiet-connection', label: 'Seeking Quiet Presence' },
    { tag: 'anxious-thoughts', label: 'Overwhelmed / Anxious' },
    { tag: 'grief-loss', label: 'Grief & Healing' },
    { tag: 'lonely', label: 'Lonely / Needing Listener' },
    { tag: 'burnout', label: 'Burnout & Exhaustion' }
  ];

  const fetchSubscriptionStatus = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('http://localhost:8000/api/v1/subscription/status', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSubscription(data);
      }
    } catch (err) {
      console.warn('Subscription status check failed:', err);
    }
  }, [token]);

  const handleUpgradeToPro = async () => {
    if (!token) return;
    setUpgrading(true);
    try {
      const res = await fetch('http://localhost:8000/api/v1/subscription/upgrade', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        await fetchSubscriptionStatus();
        setShowUpgradeModal(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpgrading(false);
    }
  };

  const checkActiveSession = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('http://localhost:8000/api/v1/connections/active', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.status && data.status !== 'none') {
        setStatus(data.status);
        setConnectionId(data.connection_id);
        if (data.messages) {
          setMessages(data.messages);
        }
      }
    } catch (err) {
      console.warn('Backend connection unavailable:', err);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      checkActiveSession();
      fetchSubscriptionStatus();
    }
  }, [token, checkActiveSession, fetchSubscriptionStatus]);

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
  }, [status, checkActiveSession]);

  const handleStartMatching = async () => {
    if (subscription && !subscription.is_unlimited && subscription.remaining_this_week <= 0) {
      setShowUpgradeModal(true);
      return;
    }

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
      
      if (res.status === 402) {
        // Quota exceeded
        setShowUpgradeModal(true);
        fetchSubscriptionStatus();
        return;
      }

      const data = await res.json();
      if (res.ok) {
        setStatus(data.status);
        setConnectionId(data.connection_id);
        fetchSubscriptionStatus();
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
    <div className="space-y-8 flex-1 flex flex-col justify-between max-h-[85vh] relative">
      {/* Header & Monetization Badge */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-light flex items-center gap-2 text-sage-950">
            <HeartHandshake className="w-6 h-6 text-sage-600" />
            Anonymous Peer Sanctuary
          </h2>
          <p className="text-xs text-sage-700 font-light mt-1">
            Safe 1-on-1 private connection with another human seeking presence and mutual care. No names, no social metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Subscription / Weekly Quota Pill */}
          {subscription && (
            <button
              onClick={() => setShowUpgradeModal(true)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-light flex items-center gap-1.5 transition-all shadow-sm ${
                subscription.is_unlimited
                  ? 'bg-sage-100 text-sage-800 border border-sage-300 hover:bg-sage-200'
                  : subscription.remaining_this_week > 0
                  ? 'bg-white/80 text-sage-800 border border-sage-200 hover:border-sage-400'
                  : 'bg-rose-50 text-rose-700 border border-rose-200 animate-pulse'
              }`}
            >
              {subscription.is_unlimited ? (
                <>
                  <Crown className="w-3.5 h-3.5 text-amber-500" />
                  <span className="font-normal">Pro • Unlimited</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-sage-600" />
                  <span>{subscription.remaining_this_week}/3 Free Sessions this week</span>
                </>
              )}
            </button>
          )}

          {status !== 'idle' && (
            <button 
              onClick={handleEndSession}
              className="px-4 py-2 rounded-full glass border border-rose-200 text-rose-700 text-xs hover:bg-rose-50 flex items-center space-x-2 transition-all shadow-sm"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Leave Session</span>
            </button>
          )}
        </div>
      </div>

      {/* Idle State — Select Emotional Focus */}
      {status === 'idle' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 max-w-xl mx-auto py-8">
          <div className="w-16 h-16 rounded-full bg-sage-100 border border-sage-200 flex items-center justify-center shadow-inner">
            <Users className="w-8 h-8 text-sage-700" />
          </div>
          <div>
            <h3 className="text-xl font-normal text-sage-950 mb-2">Connect Anonymously for Mutual Care</h3>
            <p className="text-sm text-sage-700 font-light leading-relaxed">
              Select what you are holding in your heart today. We will pair you privately with a quiet peer listener.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            {emotionsList.map(e => (
              <button
                key={e.tag}
                onClick={() => setEmotionTag(e.tag)}
                className={`p-4 rounded-2xl border text-left text-xs font-light transition-all shadow-sm ${
                  emotionTag === e.tag
                    ? 'bg-sage-100 text-sage-900 border-sage-400 font-normal ring-2 ring-sage-400/20'
                    : 'glass text-sage-700 border-sage-200/70 hover:border-sage-300'
                }`}
              >
                <div className="font-medium text-sm mb-1 text-sage-900">{e.label}</div>
                <div className="text-[11px] text-sage-600">Anonymous 1-on-1 sanctuary</div>
              </button>
            ))}
          </div>

          <button
            onClick={handleStartMatching}
            disabled={loading}
            className="w-full py-4 rounded-full bg-sage-600 hover:bg-sage-700 text-white text-sm font-medium tracking-wide shadow-lg shadow-sage-600/20 transition-all flex items-center justify-center space-x-2"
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
        <GlassCard className="flex-1 flex flex-col items-center justify-center text-center space-y-6 my-auto py-16 border-sage-200/80 bg-white/85 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-sage-100 border border-sage-300 flex items-center justify-center animate-pulse">
            <Sparkles className="w-8 h-8 text-sage-600" />
          </div>
          <div>
            <h3 className="text-xl font-light text-sage-950 mb-2">Waiting for a Quiet Peer...</h3>
            <p className="text-xs text-sage-700 font-light max-w-sm">
              We are connecting you with a peer who shares the intention of peaceful, non-judgmental presence.
            </p>
          </div>
        </GlassCard>
      )}

      {/* Connected State — Chat */}
      {status === 'connected' && (
        <div className="flex-1 flex flex-col justify-between overflow-hidden space-y-4">
          <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl glass border border-sage-300/80 text-xs font-light text-sage-800 shadow-sm">
            <span className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-sage-500 animate-ping" />
              <span className="font-normal text-sage-900">Connected with Anonymous Peer</span>
            </span>
            <span className="text-sage-600 text-[11px] flex items-center gap-1">
              <Shield className="w-3 h-3 text-sage-600" /> AES-256 Encrypted
            </span>
          </div>

          {/* Messages window */}
          <div className="flex-1 overflow-y-auto pr-2 space-y-4 max-h-[55vh]">
            {messages.length === 0 ? (
              <div className="text-center py-16 text-sage-600 text-xs font-light">
                Connected. Send a warm hello to open the room.
              </div>
            ) : (
              messages.map(m => {
                const isMe = m.sender_id === userId;
                return (
                  <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-md p-4.5 rounded-3xl text-sm font-light leading-relaxed shadow-sm ${
                        isMe
                          ? 'bg-sage-600 text-white rounded-br-none shadow-sage-600/10'
                          : 'glass bg-white/95 text-sage-900 border-sage-200/80 rounded-bl-none'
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
              className="w-full glass-input px-6 py-[18px] rounded-full pr-16 text-sm font-light text-sage-900 shadow-sm"
            />
            <button
              type="submit"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-sage-600 hover:bg-sage-700 text-white flex items-center justify-center transition-all shadow-md shadow-sage-600/20"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Serenity Pro ($4/Month) Upgrade Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-sage-950/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <GlassCard className="w-full max-w-lg p-8 relative border-sage-200 shadow-2xl space-y-6 bg-white">
            <button
              onClick={() => setShowUpgradeModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-sage-500 hover:text-sage-900 hover:bg-sage-50 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-sage-100 border border-sage-200 flex items-center justify-center text-amber-500">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-normal text-sage-950">Serenity Pro Sanctuary</h3>
                <p className="text-xs text-sage-600 font-light">Unlimited peer-to-peer healing connections</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-sage-50 border border-sage-200 flex items-baseline justify-between">
              <div>
                <span className="text-3xl font-light text-sage-950">$4</span>
                <span className="text-xs text-sage-600 font-light ml-1.5">/ month</span>
              </div>
              <span className="px-3 py-1 rounded-full bg-sage-100 text-sage-800 text-xs font-light border border-sage-200">
                Cancel anytime
              </span>
            </div>

            <div className="space-y-3 text-xs font-light text-sage-800">
              <div className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-sage-600 flex-shrink-0" />
                <span>Unlimited 1-on-1 anonymous peer sanctuary rooms</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-sage-600 flex-shrink-0" />
                <span>Priority matchmaking with mindful, attentive peers</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-sage-600 flex-shrink-0" />
                <span>Supports zero-advertising and zero-data-harvesting infrastructure</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-sage-600 flex-shrink-0" />
                <span>End-to-end AES-256 encrypted confidential channels</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col space-y-3">
              <button
                onClick={handleUpgradeToPro}
                disabled={upgrading}
                className="w-full py-4 rounded-full bg-sage-600 hover:bg-sage-700 text-white text-sm font-medium tracking-wide shadow-lg shadow-sage-600/20 transition-all flex items-center justify-center space-x-2"
              >
                {upgrading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Crown className="w-4 h-4 text-amber-300" />
                    <span>Unlock Serenity Pro ($4/mo)</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setShowUpgradeModal(false)}
                className="text-center text-xs text-sage-600 hover:text-sage-900 font-light"
              >
                Keep Free Plan (3 sessions/week)
              </button>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
