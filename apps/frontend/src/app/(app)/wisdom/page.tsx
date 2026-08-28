'use client';
import React, { useState, useEffect, useCallback } from 'react';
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

  const fetchWisdom = useCallback(async () => {
    try {
      const res = await fetch(`http://localhost:8000/api/v1/wisdom/contextual?emotions=${selectedEmotion}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setWisdoms(data);
    } catch (err) {
      console.error(err);
    }
  }, [token, selectedEmotion]);

  useEffect(() => {
    if (token) fetchWisdom();
  }, [token, selectedEmotion, fetchWisdom]);

  return (
    <div className="space-y-8 flex-1">
      <div>
        <h2 className="text-2xl font-light text-sage-950">Wisdom Retrieval</h2>
        <p className="text-xs text-sage-700 font-light mt-1">Curated passages from world philosophies and psychology to help ground you.</p>
      </div>

      {/* Emotion Selector Filter */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        {emotionsList.map(emo => (
          <button 
            key={emo} 
            onClick={() => setSelectedEmotion(emo)}
            className={`px-4 py-2 rounded-full text-xs font-light border transition-all ${
              selectedEmotion === emo
                ? 'bg-sage-600 text-white border-sage-600 shadow-sm'
                : 'glass text-sage-700 border-sage-200 hover:bg-sage-50'
            }`}
          >
            I feel {emo}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {wisdoms.length === 0 ? (
          <div className="col-span-2 text-center py-20 glass rounded-3xl border-sage-200/80 bg-white/70">
            <BookOpen className="w-8 h-8 text-sage-400 mx-auto mb-3" />
            <p className="text-sage-600 text-sm font-light">No wisdom passages seeded yet.</p>
          </div>
        ) : (
          wisdoms.map(w => (
            <GlassCard key={w.id} className="flex flex-col justify-between min-h-[180px] border-sage-200/80 bg-white/85 shadow-sm">
              <p className="text-sm font-light text-sage-900 italic leading-relaxed mb-6">
                &ldquo;{w.text}&rdquo;
              </p>
              <div className="flex justify-between items-center text-xs text-sage-600 font-light">
                <span>{w.author || 'Anonymous'}</span>
                <span className="uppercase text-[10px] tracking-wider text-sage-800 bg-sage-100 px-2.5 py-0.5 rounded border border-sage-200 font-medium">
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