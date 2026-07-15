'use client';
import React, { useState, useEffect } from 'react';

export const BreathingCircle: React.FC = () => {
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Rest'>('Inhale');
  const [counter, setCounter] = useState(4);

  useEffect(() => {
    const timer = setInterval(() => {
      setCounter((prev) => {
        if (prev <= 1) {
          // Switch phase
          if (phase === 'Inhale') {
            setPhase('Hold');
            return 4;
          } else if (phase === 'Hold') {
            setPhase('Exhale');
            return 4;
          } else if (phase === 'Exhale') {
            setPhase('Rest');
            return 4;
          } else {
            setPhase('Inhale');
            return 4;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase]);

  const getCircleSizeClass = () => {
    switch (phase) {
      case 'Inhale':
        return 'scale-125 bg-blue-500/20 border-blue-400/50';
      case 'Hold':
        return 'scale-125 bg-purple-500/20 border-purple-400/50';
      case 'Exhale':
        return 'scale-90 bg-emerald-500/20 border-emerald-400/50';
      case 'Rest':
      default:
        return 'scale-100 bg-purple-500/10 border-purple-500/20';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-12">
      <div className="relative flex items-center justify-center w-64 h-64">
        {/* Animated breathing guide ring */}
        <div className={`absolute w-48 h-48 rounded-full border-2 transition-all duration-[4000ms] ease-in-out ${getCircleSizeClass()}`} />
        
        {/* Core circle */}
        <div className="relative w-36 h-36 rounded-full glass border border-white/10 flex flex-col items-center justify-center text-center">
          <span className="text-xs font-light text-purple-300 tracking-widest uppercase mb-1">{phase}</span>
          <span className="text-4xl font-extralight">{counter}</span>
        </div>
      </div>
      <p className="text-gray-400 font-light text-center max-w-xs text-sm">
        {phase === 'Inhale' && 'Fill your lungs gently with fresh air.'}
        {phase === 'Hold' && 'Stillness. Feel the calmness in your chest.'}
        {phase === 'Exhale' && 'Release everything. Let all tension drop.'}
        {phase === 'Rest' && 'Reset. Prepare for the next cycle.'}
      </p>
    </div>
  );
};