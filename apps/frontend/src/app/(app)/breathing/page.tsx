'use client';
import React from 'react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { BreathingCircle } from '../../../components/breathing/BreathingCircle';
import { useThemeStore, HealingEnvironment } from '../../../stores/themeStore';

export default function BreathingPage() {
  const { environment, setEnvironment } = useThemeStore();
  const environments: HealingEnvironment[] = ['forest', 'rain', 'ocean', 'mountain', 'night-sky'];

  return (
    <div className="space-y-8 flex-1 flex flex-col justify-between">
      <div>
        <h2 className="text-2xl font-light text-sage-900">Calming Breathing Circles</h2>
        <p className="text-xs text-sage-700 font-light mt-1">Match your inhalation and exhalation rhythm to center your mind.</p>
      </div>

      <div className="flex-1 flex items-center justify-center py-12">
        <BreathingCircle />
      </div>

      {/* Background/Environment Selector */}
      <GlassCard className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
        <span className="text-xs text-sage-700 font-light">Choose Calming Healing Environment:</span>
        <div className="flex space-x-2">
          {environments.map(env => (
            <button 
              key={env} 
              onClick={() => setEnvironment(env)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-light capitalize border transition-all ${
                environment === env
                  ? 'bg-sage-600 text-white border-sage-600 shadow-sm'
                  : 'glass text-sage-700 border-sage-200/60 hover:bg-sage-50/60'
              }`}
            >
              {env}
            </button>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}