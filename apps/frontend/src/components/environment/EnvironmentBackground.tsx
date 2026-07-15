'use client';
import React from 'react';
import { useThemeStore } from '../../stores/themeStore';

export const EnvironmentBackground: React.FC = () => {
  const { environment } = useThemeStore();

  const getBackgroundStyles = () => {
    switch (environment) {
      case 'rain':
        return 'from-[#0F1424] via-[#090C16] to-[#04050A]';
      case 'ocean':
        return 'from-[#081B2B] via-[#040D16] to-[#02060A]';
      case 'mountain':
        return 'from-[#171E2B] via-[#0C1018] to-[#06080C]';
      case 'night-sky':
        return 'from-[#06060F] via-[#03030A] to-[#010103]';
      case 'forest':
      default:
        return 'from-[#0E1B15] via-[#060D0A] to-[#030605]';
    }
  };

  return (
    <div className={`fixed inset-0 bg-gradient-to-b ${getBackgroundStyles()} transition-all duration-1000 -z-50`}>
      {/* Floating particles background effect */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(139,92,246,0.1),rgba(255,255,255,0))] pointer-events-none" />
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[url('https://images.unsplash.com/photo-1557683316-973673baf926')] bg-repeat" />
    </div>
  );
};