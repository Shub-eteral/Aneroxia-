'use client';
import React from 'react';
import { useThemeStore } from '../../stores/themeStore';

export const EnvironmentBackground: React.FC = () => {
  const { environment } = useThemeStore();

  const getBackgroundStyles = () => {
    switch (environment) {
      case 'rain':
        return 'from-[#F0F5F2] via-[#E4ECE7] to-[#D5E2DA]';
      case 'ocean':
        return 'from-[#EFF6F4] via-[#DEECE7] to-[#CEE2DB]';
      case 'mountain':
        return 'from-[#F5F7F4] via-[#E8ECE6] to-[#DBE2D9]';
      case 'night-sky':
        return 'from-[#EBF2EC] via-[#DCE7DE] to-[#CFDED2]';
      case 'forest':
      default:
        return 'from-[#F4F8F5] via-[#E7F0E9] to-[#D9E6DC]';
    }
  };

  return (
    <div className={`fixed inset-0 bg-gradient-to-b ${getBackgroundStyles()} transition-all duration-1000 -z-50`}>
      {/* Gentle organic ambient light orbs */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-sage-300/25 blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-eucalyptus/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 left-1/4 w-96 h-96 rounded-full bg-sage-200/30 blur-3xl pointer-events-none" />
      
      {/* Subtle organic texture */}
      <div className="absolute inset-0 opacity-[0.015] pointer-events-none bg-[radial-gradient(#4E715B_1px,transparent_1px)] [background-size:20px_20px]" />
    </div>
  );
};