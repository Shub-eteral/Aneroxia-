'use client';
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { useAuthStore } from '../../../stores/authStore';
import { Edit3, BookOpen } from 'lucide-react';

interface Journal {
  id: string;
  content: string;
  mood?: number;
  emotions?: string[];
  ai_reflection?: string;
  created_at: string;
}

export default function JournalPage() {
  const token = useAuthStore(state => state.token);
  const [entries, setEntries] = useState<Journal[]>([]);
  const [content, setContent] = useState('');
  const [mood, setMood] = useState(5);
  const [emotions, setEmotions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const availableEmotions = ['anxious', 'calm', 'sad', 'hopeful', 'angry', 'grateful', 'lonely', 'connected'];

  const fetchEntries = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/v1/journal', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setEntries(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) fetchEntries();
  }, [token]);

  const toggleEmotion = (emo: string) => {
    setEmotions(prev => 
      prev.includes(emo) ? prev.filter(e => e !== emo) : [...prev, emo]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);

    try {
      const res = await fetch('http://localhost:8000/api/v1/journal', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content, mood, emotions })
      });
      if (res.ok) {
        setContent('');
        setEmotions([]);
        setMood(5);
        fetchEntries();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 flex-1">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-light">Self-Reflection Log</h2>
          <p className="text-xs text-gray-400 font-light mt-1">A private log that is fully encrypted and never exposed.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Editor Form */}
        <GlassCard className="flex flex-col justify-between">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center space-x-2 text-purple-300">
              <Edit3 className="w-4 h-4" />
              <span className="text-sm font-light">Write down your thoughts...</span>
            </div>
            
            <textarea 
              value={content} 
              onChange={(e) => setContent(e.target.value)} 
              placeholder="What are you experiencing right now?"
              className="w-full glass-input p-4 rounded-2xl min-h-[160px] text-sm font-light"
              required
            />

            <div>
              <label className="block text-xs text-gray-400 font-light mb-2">Mood Indicator (1 - 10)</label>
              <input 
                type="range" 
                min="1" 
                max="10" 
                value={mood} 
                onChange={(e) => setMood(Number(e.target.value))} 
                className="w-full accent-purple-600"
              />
              <div className="flex justify-between text-xs text-gray-500 font-light px-1">
                <span>Struggling</span>
                <span>Neutral</span>
                <span>Flourishing</span>
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 font-light mb-2">Current Emotions</label>
              <div className="flex flex-wrap gap-2">
                {availableEmotions.map(emo => (
                  <button 
                    key={emo} 
                    type="button" 
                    onClick={() => toggleEmotion(emo)}
                    className={`px-3 py-1 rounded-full text-xs font-light border transition-all ${
                      emotions.includes(emo)
                        ? 'bg-purple-600/30 text-purple-300 border-purple-500/40'
                        : 'glass text-gray-400 border-transparent hover:border-white/5'
                    }`}
                  >
                    {emo}
                  </button>
                ))}
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium tracking-wide transition-all"
            >
              {loading ? 'Encrypting...' : 'Save to Log'}
            </button>
          </form>
        </GlassCard>

        {/* Previous Entries List */}
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
          {entries.length === 0 ? (
            <div className="text-center py-20 glass rounded-3xl">
              <BookOpen className="w-8 h-8 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 text-sm font-light">No reflections recorded yet. Write your first entry.</p>
            </div>
          ) : (
            entries.map(entry => (
              <GlassCard key={entry.id} className="space-y-3">
                <div className="flex justify-between text-xs text-gray-500 font-light">
                  <span>{new Date(entry.created_at).toLocaleDateString()}</span>
                  <span className="text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/10">
                    Mood: {entry.mood || 'N/A'}
                  </span>
                </div>
                <p className="text-sm font-light text-gray-300 whitespace-pre-wrap leading-relaxed">
                  {entry.content}
                </p>
                {entry.emotions && entry.emotions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {entry.emotions.map(e => (
                      <span key={e} className="text-[10px] bg-white/5 px-2.5 py-0.5 rounded-full border border-white/5 text-gray-400">
                        {e}
                      </span>
                    ))}
                  </div>
                )}
                {entry.ai_reflection && (
                  <div className="mt-3 p-3 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 text-xs text-indigo-200/90 font-light leading-relaxed">
                    <span className="font-normal text-indigo-300 block mb-1">Serenity's reflection:</span>
                    {entry.ai_reflection}
                  </div>
                )}
              </GlassCard>
            ))
          )}
        </div>
      </div>
    </div>
  );
}