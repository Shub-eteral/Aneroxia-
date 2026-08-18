'use client';
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { useAuthStore } from '../../../stores/authStore';
import { BookOpen } from 'lucide-react';

interface Wisdom {
  id: string;
  text: string;
  source: string;
  author?: string;
  tags: string[];
}

export default function WisdomPage() {
  const token = useAuthStore(state => state.token);
  const [wisdoms, setWisdoms] = useState<Wisdom[]>([]);
  const [selectedEmotion, setSelectedEmotion] = useState('anxious');

  const emotionsList = ['anxious', 'sad', 'angry', 'restless', 'lonely', 'exhausted'];

  const fetchWisdom = async () => {
    try {
      const res = await fetch(`http://localhost:8000/api/v1/wisdom/contextual?emotions=${selectedEmotion}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setWisdoms(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) fetchWisdom();
  }, [token, selectedEmotion]);

  return (
    <div className="space-y-8 flex-1">
      <div>
        <h2 className="text-2xl font-light">Wisdom Retrieval</h2>
        <p className="text-xs text-gray-400 font-light mt-1">Curated passages from world philosophies and psychology to help ground you.</p>
      </div>

      {/* Emotion Selector Filter */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        {emotionsList.map(emo => (
          <button 
            key={emo} 
            onClick={() => setSelectedEmotion(emo)}
            className={`px-4 py-2 rounded-full text-xs font-light border transition-all ${
              selectedEmotion === emo
                ? 'bg-purple-600/30 text-purple-300 border-purple-500/40'
                : 'glass text-gray-400 border-transparent hover:border-white/5'
            }`}
          >
            I feel {emo}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {wisdoms.length === 0 ? (
          <div className="col-span-2 text-center py-20 glass rounded-3xl">
            <BookOpen className="w-8 h-8 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400 text-sm font-light">No wisdom passages seeded yet.</p>
          </div>
        ) : (
          wisdoms.map(w => (
            <GlassCard key={w.id} className="flex flex-col justify-between min-h-[180px]">
              <p className="text-sm font-light text-gray-200 italic leading-relaxed mb-6">
                &ldquo;{w.text}&rdquo;
              </p>
              <div className="flex justify-between items-center text-xs text-gray-500 font-light">
                <span>{w.author || 'Anonymous'}</span>
                <span className="uppercase text-[10px] tracking-wider text-purple-400 bg-purple-500/5 px-2 py-0.5 rounded border border-purple-500/10">
                  {w.source}
                </span>
              </div>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
}