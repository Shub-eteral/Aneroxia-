'use client';
import React from 'react';

interface CompanionAvatarProps {
  state?: 'idle' | 'listening' | 'responding';
}

export const CompanionAvatar: React.FC<CompanionAvatarProps> = ({ state = 'idle' }) => {
  const getAnimationClass = () => {
    switch (state) {
      case 'listening':
        return 'animate-ping duration-1000 opacity-70';
      case 'responding':
        return 'animate-pulse duration-700 opacity-90 scale-105';
      case 'idle':
      default:
        return 'animate-pulse duration-2000 opacity-80';
    }
  };

  return (
    <div className="relative flex items-center justify-center w-24 h-24">
      {/* Outer ambient glow rings */}
      <div className={`absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 via-indigo-500 to-emerald-500 blur-xl ${getAnimationClass()}`} />
      
      {/* Core glowing sphere */}
      <div className="relative w-16 h-16 rounded-full bg-gradient-to-tr from-purple-600 via-indigo-500 to-purple-400 border border-white/20 shadow-2xl flex items-center justify-center">
        <div className="w-12 h-12 rounded-full bg-white/10 blur-sm" />
      </div>
    </div>
  );
};