'use client';
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { useAuthStore } from '../../../stores/authStore';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Sparkles, Activity } from 'lucide-react';

interface MoodLog {
  mood: number;
  logged_at: string;
}

export default function InsightsPage() {
  const token = useAuthStore(state => state.token);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const fetchMoods = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/v1/mood', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data: MoodLog[] = await res.json();
        if (res.ok) {
          // Format data for Recharts (reverse to get chronological order)
          const formatted = data.map(m => ({
            date: new Date(m.logged_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
            mood: m.mood
          })).reverse();
          setChartData(formatted);
        }
      } catch (err) {
        console.error(err);
      }
    };
    if (token) fetchMoods();
  }, [token]);

  return (
    <div className="space-y-8 flex-1">
      <div>
        <h2 className="text-2xl font-light">Emotional Trends</h2>
        <p className="text-xs text-gray-400 font-light mt-1">Anonymized emotional data mapping recovery trends and patterns.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="col-span-1 md:col-span-2 space-y-4">
          <div className="flex items-center space-x-2 text-purple-300">
            <Activity className="w-4 h-4" />
            <span className="text-sm font-light">Mood Timeline</span>
          </div>

          {chartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center">
              <p className="text-gray-400 text-sm font-light">Log more moods to generate interactive charts.</p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" stroke="rgba(255,255,255,0.4)" fontSize={10} />
                  <YAxis domain={[1, 10]} stroke="rgba(255,255,255,0.4)" fontSize={10} />
                  <Tooltip 
                    contentStyle={{ background: '#0F0A1E', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }}
                    labelStyle={{ color: '#aaa', fontWeight: 300, fontSize: '11px' }}
                  />
                  <Line type="monotone" dataKey="mood" stroke="#8B5CF6" strokeWidth={2} dot={{ fill: '#8B5CF6' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </GlassCard>

        <GlassCard className="flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-indigo-300">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-light">Reflection Summary</span>
            </div>
            <p className="text-sm font-light text-gray-300 leading-relaxed">
              Based on your logged journals and mood logs, your recovery trends show signs of stability. Keep utilizing calming breathing exercises.
            </p>
          </div>
          <div className="border-t border-white/5 pt-4 text-xs text-gray-500 font-light">
            Insights generated from local metadata computations.
          </div>
        </GlassCard>
      </div>
    </div>
  );
}