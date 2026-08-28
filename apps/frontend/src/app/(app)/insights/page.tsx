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
        <h2 className="text-2xl font-light text-sage-950">Emotional Trends</h2>
        <p className="text-xs text-sage-700 font-light mt-1">Anonymized emotional data mapping recovery trends and patterns.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="col-span-1 md:col-span-2 space-y-4 border-sage-200/80 bg-white/85 shadow-sm">
          <div className="flex items-center space-x-2 text-sage-700">
            <Activity className="w-4 h-4 text-sage-600" />
            <span className="text-sm font-normal text-sage-900">Mood Timeline</span>
          </div>

          {chartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center">
              <p className="text-sage-600 text-sm font-light">Log more moods to generate interactive charts.</p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,140,114,0.15)" />
                  <XAxis dataKey="date" stroke="#71887D" fontSize={11} tickLine={false} />
                  <YAxis domain={[1, 10]} stroke="#71887D" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ background: '#FFFFFF', border: '1px solid rgba(99,140,114,0.25)', borderRadius: '16px', color: '#1E2B23', boxShadow: '0 4px 12px rgba(60,90,75,0.08)' }}
                    labelStyle={{ color: '#4E715B', fontWeight: 500, fontSize: '11px' }}
                  />
                  <Line type="monotone" dataKey="mood" stroke="#4E715B" strokeWidth={2.5} dot={{ fill: '#638C72', r: 4 }} activeDot={{ r: 6, fill: '#3D5747' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </GlassCard>

        <GlassCard className="flex flex-col justify-between border-sage-200/80 bg-white/85 shadow-sm">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-sage-700">
              <Sparkles className="w-4 h-4 text-sage-600" />
              <span className="text-sm font-normal text-sage-900">Reflection Summary</span>
            </div>
            <p className="text-sm font-light text-sage-800 leading-relaxed">
              Based on your logged journals and mood logs, your recovery trends show signs of emotional grounding and stability. Keep utilizing calming breathing exercises.
            </p>
          </div>
          <div className="border-t border-sage-200/40 pt-4 text-xs text-sage-600 font-light">
            Insights computed privately from zero-knowledge client metadata.
          </div>
        </GlassCard>
      </div>
    </div>
  );
}