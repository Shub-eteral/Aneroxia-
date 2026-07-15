'use client';
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { useAuthStore } from '../../../stores/authStore';
import { Smile } from 'lucide-react';

interface MoodLog {
  id: string;
  mood: number;
  emotions: string[];
  note?: string;
  logged_at: string;
}

export default function MoodPage() {
  const token = useAuthStore(state => state.token);
  const [moods, setMoods] = useState<MoodLog[]>([]);
  const [mood, setMood] = useState(5);
  const [note, setNote] = useState('');
  const [emotions, setEmotions] = useState<string[]>([]);
  
  const availableEmotions = ['stressed', 'anxious', 'peaceful', 'hopeful', 'exhausted', 'confident', 'burnout', 'stable'];

  const fetchMoods = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/v1/mood', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setMoods(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) fetchMoods();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8000/api/v1/mood', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ mood, emotions, note })
      });
      if (res.ok) {
        setNote('');
        setEmotions([]);
        setMood(5);
        fetchMoods();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getMoodColor = (val: number) => {
    if (val <= 3) return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
    if (val <= 6) return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
  };

  return (
    <div className="space-y-8 flex-1">
      <div>
        <h2 className="text-2xl font-light">Mood Logger</h2>
        <p className="text-xs text-gray-400 font-light mt-1">Reflect on your mental state to map emotional trends.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <GlassCard>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs text-gray-400 font-light mb-3">Mood Score: {mood}</label>
              <input 
                type="range" min="1" max="10" 
                value={mood} 
                onChange={(e) => setMood(Number(e.target.value))} 
                className="w-full accent-purple-600"
              />
              <div className="flex justify-between text-xs text-gray-500 font-light">
                <span>Struggling</span>
                <span>Neutral</span>
                <span>Flourishing</span>
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 font-light mb-2">How are you feeling?</label>
              <div className="flex flex-wrap gap-2">
                {availableEmotions.map(emo => (
                  <button 
                    key={emo} type="button"
                    onClick={() => setEmotions(prev => prev.includes(emo) ? prev.filter(e => e !== emo) : [...prev, emo])}
                    className={`px-3 py-1 rounded-full text-xs font-light border transition-all ${
                      emotions.includes(emo)
                        ? 'bg-purple-500/20 text-purple-300 border-purple-400/40'
                        : 'glass text-gray-400 border-transparent hover:border-white/5'
                    }`}
                  >
                    {emo}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 font-light mb-2">Optional Notes (Private)</label>
              <input 
                type="text" value={note} 
                onChange={(e) => setNote(e.target.value)} 
                placeholder="What factors are influencing this?"
                className="w-full glass-input px-4 py-3 rounded-2xl text-sm font-light"
              />
            </div>

            <button type="submit" className="w-full py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium tracking-wide">
              Log Today's Mood
            </button>
          </form>
        </GlassCard>

        {/* History list */}
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
          {moods.length === 0 ? (
            <div className="text-center py-20 glass rounded-3xl">
              <Smile className="w-8 h-8 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 text-sm font-light">No moods logged yet.</p>
            </div>
          ) : (
            moods.map(m => (
              <GlassCard key={m.id} className="flex justify-between items-center">
                <div className="space-y-2">
                  <span className="text-xs text-gray-500 block">{new Date(m.logged_at).toLocaleDateString()}</span>
                  {m.note && <p className="text-sm font-light text-gray-300">{m.note}</p>}
                  <div className="flex flex-wrap gap-1">
                    {m.emotions.map(e => (
                      <span key={e} className="text-[10px] bg-white/5 px-2 py-0.5 rounded-full border border-white/5 text-gray-400">
                        {e}
                      </span>
                    ))}
                  </div>
                </div>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border text-sm font-light ${getMoodColor(m.mood)}`}>
                  {m.mood}
                </div>
              </GlassCard>
            ))
          )}
        </div>
      </div>
    </div>
  );
}