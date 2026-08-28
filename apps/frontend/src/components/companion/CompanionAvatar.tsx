'use client';
import React from 'react';

interface CompanionAvatarProps {
  state?: 'idle' | 'listening' | 'responding';
}

export const CompanionAvatar: React.FC<CompanionAvatarProps> = ({ state = 'idle' }) => {
  const getAnimationClass = () => {
    switch (state) {
      case 'listening':
        return 'animate-ping duration-1000 opacity-60';
      case 'responding':
        return 'animate-pulse duration-700 opacity-80 scale-105';
      case 'idle':
      default:
        return 'animate-pulse duration-2000 opacity-70';
    }
  };

  return (
    <div className="relative flex items-center justify-center w-20 h-20">
      {/* Outer ambient glow rings */}
      <div className={`absolute inset-0 rounded-full bg-gradient-to-r from-sage-400 via-eucalyptus to-sage-300 blur-xl ${getAnimationClass()}`} />
      
      {/* Core glowing sphere */}
      <div className="relative w-14 h-14 rounded-full bg-gradient-to-tr from-sage-600 via-sage-400 to-white border border-white/60 shadow-lg flex items-center justify-center">
        <div className="w-10 h-10 rounded-full bg-white/40 blur-xs" />
        <div className="absolute w-4 h-4 rounded-full bg-white/90 shadow-sm" />
      </div>
    </div>
  );
};