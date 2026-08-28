'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { useAuthStore } from '../../../stores/authStore';
import { Brain, Trash2, ShieldAlert, Sparkles, Plus, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface AIMemoryItem {
  id: string;
  memory_type: string;
  content: string;
  importance_score: number;
  last_accessed_at: string;
}


export default function MemoryPage() {
  const token = useAuthStore(state => state.token);
  const [memories, setMemories] = useState<AIMemoryItem[]>([]);
  const [newContent, setNewContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [purgedMessage, setPurgedMessage] = useState(false);

  const fetchMemories = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:8000/api/v1/memory', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setMemories(data);
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchMemories();
  }, [token, fetchMemories]);

  const handleAddMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    setLoading(true);

    try {
      const res = await fetch('http://localhost:8000/api/v1/memory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: newContent, memory_type: 'preference' })
      });
      if (res.ok) {
        setNewContent('');
        fetchMemories();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMemory = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:8000/api/v1/memory/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchMemories();
    } catch (err) {
      console.error(err);
    }
  };

  const handlePurgeAll = async () => {
    if (!window.confirm("Are you sure you want to purge all AI emotional memory? This will irreversibly delete all remembered context.")) {
      return;
    }

    try {
      const res = await fetch('http://localhost:8000/api/v1/memory/purge', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setMemories([]);
        setPurgedMessage(true);
        setTimeout(() => setPurgedMessage(false), 4000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 flex-1">
      {/* Top Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-light flex items-center gap-2 text-sage-950">
            <Brain className="w-6 h-6 text-sage-600" />
            AI Emotional Memory & Radical Privacy
          </h2>
          <p className="text-xs text-sage-700 font-light mt-1">
            You hold total ownership over what Serenity remembers. All memory fragments are AES-256 encrypted and can be edited or purged at any moment.
          </p>
        </div>
        <button
          onClick={handlePurgeAll}
          className="px-4 py-2 rounded-full glass border border-rose-200 text-rose-700 text-xs hover:bg-rose-50 flex items-center space-x-2 transition-all shadow-sm"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Zero-Knowledge Memory Purge</span>
        </button>
      </div>

      {purgedMessage && (
        <div className="p-4 rounded-2xl bg-sage-50 border border-sage-200 text-sage-800 text-xs font-light flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-sage-600" />
          <span>All AI emotional memory fragments have been irreversibly purged.</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Memory List */}
        <div className="md:col-span-2 space-y-4 max-h-[70vh] overflow-y-auto pr-2">
          {memories.length === 0 ? (
            <GlassCard className="text-center py-16 border-sage-200/80 bg-white/70">
              <Sparkles className="w-8 h-8 text-sage-400 mx-auto mb-3" />
              <p className="text-sage-700 text-sm font-normal">No emotional memory fragments stored.</p>
              <p className="text-xs text-sage-500 font-light mt-1">Serenity will naturally remember your gentle preferences as you reflect.</p>
            </GlassCard>
          ) : (
            memories.map(m => (
              <GlassCard key={m.id} className="flex justify-between items-start space-x-4 border-sage-200/80 bg-white/85 shadow-sm">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] uppercase tracking-wider text-sage-800 bg-sage-100 px-2 py-0.5 rounded border border-sage-200 font-medium">
                      {m.memory_type}
                    </span>
                    <span className="text-xs text-sage-500 font-light">
                      Importance: {(m.importance_score * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className="text-sm font-light text-sage-900 leading-relaxed">
                    {m.content}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteMemory(m.id)}
                  className="text-sage-400 hover:text-rose-600 transition-all p-1"
                  title="Delete memory"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </GlassCard>
            ))
          )}
        </div>

        {/* Add Memory & Privacy Protocol Card */}
        <div className="space-y-6">
          <GlassCard className="space-y-4 border-sage-200/80 bg-white/85 shadow-sm">
            <h3 className="text-base font-normal flex items-center space-x-2 text-sage-900">
              <Plus className="w-4 h-4 text-sage-600" />
              <span>Add Custom AI Preference</span>
            </h3>
            <form onSubmit={handleAddMemory} className="space-y-3">
              <textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="e.g. 'I prefer quiet, poetic reflections rather than direct advice.'"
                className="w-full glass-input p-3 rounded-2xl text-xs font-light text-sage-900 placeholder:text-sage-400 min-h-[90px]"
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-2xl bg-sage-600 hover:bg-sage-700 text-white text-xs font-medium tracking-wide shadow-md shadow-sage-600/20 transition-all"
              >
                {loading ? 'Encrypting...' : 'Save Preference Memory'}
              </button>
            </form>
          </GlassCard>

          <GlassCard className="space-y-3 border-sage-200/80 bg-white/85 shadow-sm">
            <div className="flex items-center space-x-2 text-sage-700">
              <ShieldAlert className="w-4 h-4 text-sage-600" />
              <h4 className="text-xs font-medium uppercase tracking-wider text-sage-900">Privacy Guarantee</h4>
            </div>
            <p className="text-xs text-sage-700 font-light leading-relaxed">
              Memories are never sold, never trained on external public models, and never accessible by third parties.
            </p>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
