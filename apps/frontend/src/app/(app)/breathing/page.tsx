'use client';
import React, { useState } from 'react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { BreathingCircle } from '../../../components/breathing/BreathingCircle';
import { useThemeStore, HealingEnvironment } from '../../../stores/themeStore';

export default function BreathingPage() {
  const { environment, setEnvironment } = useThemeStore();
  const environments: HealingEnvironment[] = ['forest', 'rain', 'ocean', 'mountain', 'night-sky'];

  return (
    <div className="space-y-8 flex-1 flex flex-col justify-between">
      <div>
        <h2 className="text-2xl font-light">Calming Breathing Circles</h2>
        <p className="text-xs text-gray-400 font-light mt-1">Match your inhalation and exhalation rhythm to center your mind.</p>
      </div>

      <div className="flex-1 flex items-center justify-center py-12">
        <BreathingCircle />
      </div>

      {/* Background/Environment Selector */}
      <GlassCard className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
        <span className="text-xs text-gray-400 font-light">Choose Calming Healing Environment:</span>
        <div className="flex space-x-2">
          {environments.map(env => (
            <button 
              key={env} 
              onClick={() => setEnvironment(env)}
              className={`px-3 py-1.5 rounded-full text-xs font-light border transition-all ${
                environment === env
                  ? 'bg-purple-600/30 text-purple-300 border-purple-500/40'
                  : 'glass text-gray-400 border-transparent hover:border-white/5'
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