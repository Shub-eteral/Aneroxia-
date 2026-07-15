'use client';
import Link from 'next/link';
import { Shield, Sparkles, UserCheck, Heart } from 'lucide-react';

export default function LandingPage() {
  return (
    <main className="min-h-screen relative flex flex-col items-center justify-between p-6 bg-gradient-to-b from-[#0F0A1E] via-[#05030A] to-[#0A0714]">
      {/* Decorative ambient gradients */}
      <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full bg-purple-900/10 blur-3xl" />
      <div className="absolute bottom-20 right-1/4 w-96 h-96 rounded-full bg-indigo-900/10 blur-3xl" />

      {/* Header */}
      <header className="w-full max-w-6xl flex justify-between items-center py-6 z-10">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-purple-500/30 flex items-center justify-center border border-purple-500/50">
            <Heart className="w-4 h-4 text-purple-400 fill-purple-400/20" />
          </div>
          <span className="text-xl font-medium tracking-wide">Serenity</span>
        </div>
        <Link href="/login" className="px-5 py-2 rounded-full glass hover:bg-white/5 transition-all text-sm font-light">
          Enter Sanctuary
        </Link>
      </header>

      {/* Hero */}
      <div className="flex-1 w-full max-w-3xl flex flex-col items-center justify-center text-center px-4 z-10 py-16">
        <span className="px-3 py-1 text-xs rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20 mb-6">
          A Sanctuary, Not A Social Network
        </span>
        <h1 className="text-4xl md:text-6xl font-light tracking-tight mb-6 leading-tight">
          Your private sanctuary for <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-300 to-sage">
            emotional wellbeing
          </span>
        </h1>
        <p className="text-gray-400 font-light text-base md:text-lg mb-10 max-w-xl">
          No followers. No likes. No advertisements. No data harvesting. 
          Just a quiet, safe room for self-reflection and healing guided by emotional AI.
        </p>
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <Link href="/login?anonymous=true" className="px-8 py-3.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium tracking-wide shadow-lg shadow-purple-500/10 transition-all">
            Enter Anonymously
          </Link>
          <Link href="/login" className="px-8 py-3.5 rounded-full glass hover:bg-white/5 text-sm font-light tracking-wide transition-all">
            Sign In with Email
          </Link>
        </div>
      </div>

      {/* Features Grid */}
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-6 py-12 z-10">
        <div className="glass p-6 rounded-3xl flex flex-col space-y-4">
          <Shield className="w-6 h-6 text-purple-400" />
          <h3 className="text-lg font-normal">Sacred Privacy</h3>
          <p className="text-sm text-gray-400 font-light">
            All journal entries and reflections are AES-encrypted. Your personal emotional trends never leave your device.
          </p>
        </div>
        <div className="glass p-6 rounded-3xl flex flex-col space-y-4">
          <Sparkles className="w-6 h-6 text-indigo-300" />
          <h3 className="text-lg font-normal">AI Companion</h3>
          <p className="text-sm text-gray-400 font-light">
            An emotionally intelligent agent who learns your communication preferences and guides you without judgment.
          </p>
        </div>
        <div className="glass p-6 rounded-3xl flex flex-col space-y-4">
          <UserCheck className="w-6 h-6 text-emerald-400" />
          <h3 className="text-lg font-normal">Zero Addiction Loop</h3>
          <p className="text-sm text-gray-400 font-light">
            No streaks, no notifications, and no daily locks. We welcome you whenever you need us, and encourage you to disconnect.
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full max-w-6xl flex justify-between items-center py-6 border-t border-white/5 text-xs text-gray-500 font-light z-10">
        <span>© 2026 Serenity. All rights reserved.</span>
        <div className="space-x-4">
          <a href="#" className="hover:text-gray-300">Privacy Policy</a>
          <a href="#" className="hover:text-gray-300">Crisis Resources</a>
        </div>
      </footer>
    </main>
  );
}