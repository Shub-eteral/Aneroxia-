'use client';
import React from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { useAuthStore } from '../../stores/authStore';

export default function SettingsPage() {
  const userName = useAuthStore(state => state.userName);
  const isAnonymous = useAuthStore(state => state.isAnonymous);

  return (
    <div className="space-y-8 flex-1">
      <div>
        <h2 className="text-2xl font-light">Sanctuary Settings</h2>
        <p className="text-xs text-gray-400 font-light mt-1">Configure your personal and security parameters.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <GlassCard className="space-y-4">
          <h3 className="text-base font-normal">Profile Summary</h3>
          <div className="space-y-2 text-sm font-light text-gray-300">
            <p><strong>Preferred Name:</strong> {userName || 'User'}</p>
            <p><strong>Account Mode:</strong> {isAnonymous ? 'Anonymous Guest' : 'Email Registered'}</p>
          </div>
        </GlassCard>

        <GlassCard className="space-y-4">
          <h3 className="text-base font-normal">Radical Privacy Configuration</h3>
          <p className="text-xs text-gray-400 font-light leading-relaxed">
            All data records, journal notes, and emotional trends are locked behind zero-knowledge AES-256 keys generated during server initialization. No diagnostics are shared.
          </p>
        </GlassCard>
      </div>
    </div>
  );
}