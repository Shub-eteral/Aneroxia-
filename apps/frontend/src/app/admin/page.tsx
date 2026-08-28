'use client';
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { Activity, ShieldCheck, Users, BookOpen, HeartHandshake, Cpu, HardDrive, AlertTriangle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface SystemMetrics {
  users_total: number;
  anonymous_users: number;
  registered_users: number;
  journal_entries_encrypted: number;
  mood_logs_total: number;
  active_peer_rooms: number;
  safety_crisis_events: number;
  system_health: {
    status: string;
    cpu_percent: number;
    memory_percent: number;
    database_connection: string;
  };
}

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMetrics = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/v1/admin/metrics');
      const data = await res.json();
      if (res.ok) setMetrics(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="min-h-screen p-8 bg-gradient-to-b from-[#F7FAF8] via-[#EFF5F1] to-[#E5EFE8] text-sage-900">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-sage-200/50 pb-6">
          <div className="flex items-center space-x-4">
            <Link href="/companion" className="p-2 rounded-full glass border-sage-200 text-sage-700 hover:bg-white transition-all shadow-sm">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-light tracking-wide flex items-center gap-2 text-sage-950">
                <ShieldCheck className="w-6 h-6 text-sage-600" />
                Sanctuary Admin & System Health Panel
              </h1>
              <p className="text-xs text-sage-700 font-light mt-1">
                Real-time anonymized telemetry, system loads, and safety event tracking.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-xs font-light text-sage-800 bg-sage-100 px-3.5 py-1.5 rounded-full border border-sage-200 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-sage-600 animate-ping" />
            <span className="font-normal">Telemetry Live</span>
          </div>
        </div>

        {loading || !metrics ? (
          <div className="text-center py-20 text-sage-600 font-light text-sm">
            Loading real-time sanctuary telemetry...
          </div>
        ) : (
          <div className="space-y-8">
            {/* Stat Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <GlassCard className="space-y-2 border-sage-200/80 bg-white/85 shadow-sm">
                <div className="flex justify-between items-center text-sage-600">
                  <span className="text-xs font-normal">Total Sanctuary Users</span>
                  <Users className="w-4 h-4 text-sage-600" />
                </div>
                <div className="text-3xl font-light text-sage-950">{metrics.users_total}</div>
                <div className="text-[11px] text-sage-600 font-light">
                  {metrics.anonymous_users} Guest / {metrics.registered_users} Email
                </div>
              </GlassCard>

              <GlassCard className="space-y-2 border-sage-200/80 bg-white/85 shadow-sm">
                <div className="flex justify-between items-center text-sage-600">
                  <span className="text-xs font-normal">Encrypted Journal Notes</span>
                  <BookOpen className="w-4 h-4 text-sage-600" />
                </div>
                <div className="text-3xl font-light text-sage-950">{metrics.journal_entries_encrypted}</div>
                <div className="text-[11px] text-sage-600 font-light">AES-256-GCM zero-knowledge</div>
              </GlassCard>

              <GlassCard className="space-y-2 border-sage-200/80 bg-white/85 shadow-sm">
                <div className="flex justify-between items-center text-sage-600">
                  <span className="text-xs font-normal">Active Peer Rooms</span>
                  <HeartHandshake className="w-4 h-4 text-sage-600" />
                </div>
                <div className="text-3xl font-light text-sage-950">{metrics.active_peer_rooms}</div>
                <div className="text-[11px] text-sage-700 font-light">1-on-1 anonymous rooms</div>
              </GlassCard>

              <GlassCard className="space-y-2 border-sage-200/80 bg-white/85 shadow-sm">
                <div className="flex justify-between items-center text-sage-600">
                  <span className="text-xs font-normal">Safety Crisis Events</span>
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-3xl font-light text-amber-800">{metrics.safety_crisis_events}</div>
                <div className="text-[11px] text-sage-600 font-light">Global 24/7 helplines dispatched</div>
              </GlassCard>
            </div>

            {/* System Performance & Telemetry Detail */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <GlassCard className="space-y-6 border-sage-200/80 bg-white/85 shadow-sm">
                <h3 className="text-base font-normal flex items-center space-x-2 text-sage-900">
                  <Cpu className="w-5 h-5 text-sage-600" />
                  <span>Infrastructure Performance</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-light text-sage-700 mb-1.5">
                      <span>CPU Utilization</span>
                      <span className="font-normal text-sage-900">{metrics.system_health.cpu_percent}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-sage-100 overflow-hidden">
                      <div 
                        className="h-full bg-sage-600 transition-all duration-500 rounded-full" 
                        style={{ width: `${Math.min(100, metrics.system_health.cpu_percent)}%` }} 
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-light text-sage-700 mb-1.5">
                      <span>Memory Load</span>
                      <span className="font-normal text-sage-900">{metrics.system_health.memory_percent}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-sage-100 overflow-hidden">
                      <div 
                        className="h-full bg-eucalyptus transition-all duration-500 rounded-full" 
                        style={{ width: `${Math.min(100, metrics.system_health.memory_percent)}%` }} 
                      />
                    </div>
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="space-y-4 border-sage-200/80 bg-white/85 shadow-sm">
                <h3 className="text-base font-normal flex items-center space-x-2 text-sage-900">
                  <HardDrive className="w-5 h-5 text-sage-600" />
                  <span>Database & Service Cluster</span>
                </h3>

                <div className="space-y-3 text-xs font-light text-sage-800">
                  <div className="flex justify-between py-2 border-b border-sage-200/40">
                    <span>Database Connection Status</span>
                    <span className="text-sage-700 capitalize font-medium">{metrics.system_health.database_connection}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-sage-200/40">
                    <span>Prometheus Instrumentator</span>
                    <span className="text-sage-700 font-medium">Active (/metrics)</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span>Zero-Knowledge Policy</span>
                    <span className="text-sage-700 font-medium">Strictly Enforced</span>
                  </div>
                </div>
              </GlassCard>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
