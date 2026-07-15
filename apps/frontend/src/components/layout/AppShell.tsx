'use client';
import React from 'react';
import { Sidebar } from './Sidebar';
import { EnvironmentBackground } from '../environment/EnvironmentBackground';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen relative flex">
      <Sidebar />
      <div className="flex-1 pl-64 min-h-screen flex flex-col">
        <main className="p-8 max-w-5xl w-full mx-auto flex-1 flex flex-col">
          {children}
        </main>
      </div>
      <EnvironmentBackground />
    </div>
  );
};