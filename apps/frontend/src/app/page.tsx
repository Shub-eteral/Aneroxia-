'use client';
import Link from 'next/link';
import { Shield, Sparkles, UserCheck, Heart } from 'lucide-react';
import { SerenityLogo } from '../components/brand/SerenityLogo';

export default function LandingPage() {
  return (
    <main className="min-h-screen relative flex flex-col items-center justify-between p-6 bg-gradient-to-b from-[#F7FAF8] via-[#EFF5F1] to-[#E5EFE8] text-sage-900">
      {/* Soft ambient light orbs */}
      <div className="absolute top-10 left-1/4 w-96 h-96 rounded-full bg-sage-200/40 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 rounded-full bg-eucalyptus/20 blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-6xl flex justify-between items-center py-6 z-10">
        <div className="flex items-center space-x-2">
          <SerenityLogo className="h-12 w-12" priority />
          <span className="font-medium tracking-wide text-xl text-sage-900">Serenity</span>
        </div>
        <Link href="/login" className="px-5 py-2.5 rounded-full glass border border-sage-200 text-sage-800 hover:bg-white/80 transition-all text-sm font-light shadow-sm">
          Enter Sanctuary
        </Link>
      </header>

      {/* Hero */}
      <div className="flex-1 w-full max-w-3xl flex flex-col items-center justify-center text-center px-4 z-10 py-16">
        <span className="px-3.5 py-1 text-xs rounded-full bg-sage-100 text-sage-800 border border-sage-200/80 mb-6 font-light">
          A Sanctuary, Not A Social Network
        </span>
        <h1 className="text-4xl md:text-6xl font-light tracking-tight mb-6 leading-tight text-sage-950">
          Your private sanctuary for <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-sage-700 via-sage-600 to-eucalyptus font-normal">
            emotional wellbeing
          </span>
        </h1>
        <p className="text-sage-700 font-light text-base md:text-lg mb-10 max-w-xl leading-relaxed">
          No followers. No likes. No advertisements. No data harvesting. 
          Just a quiet, safe room for self-reflection and healing guided by emotional AI.
        </p>
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <Link href="/login?anonymous=true" className="px-8 py-3.5 rounded-full bg-sage-600 hover:bg-sage-700 text-white text-sm font-medium tracking-wide shadow-lg shadow-sage-600/20 transition-all">
            Enter Anonymously
          </Link>
          <Link href="/login" className="px-8 py-3.5 rounded-full glass border border-sage-200/80 hover:bg-white text-sage-800 text-sm font-light tracking-wide transition-all shadow-sm">
            Sign In with Email
          </Link>
        </div>
      </div>

      {/* Features Grid */}
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-6 py-12 z-10">
        <div className="glass p-6 rounded-3xl flex flex-col space-y-3.5 border-sage-200/60 shadow-sm">
          <Shield className="w-6 h-6 text-sage-600" />
          <h3 className="text-lg font-normal text-sage-900">Sacred Privacy</h3>
          <p className="text-sm text-sage-700 font-light leading-relaxed">
            All journal entries and reflections are AES-256 encrypted. Your personal emotional data is zero-knowledge protected.
          </p>
        </div>
        <div className="glass p-6 rounded-3xl flex flex-col space-y-3.5 border-sage-200/60 shadow-sm">
          <Sparkles className="w-6 h-6 text-eucalyptus" />
          <h3 className="text-lg font-normal text-sage-900">AI Companion</h3>
          <p className="text-sm text-sage-700 font-light leading-relaxed">
            An emotionally intelligent presence that remembers your preferences, adapting with warmth and non-judgmental guidance.
          </p>
        </div>
        <div className="glass p-6 rounded-3xl flex flex-col space-y-3.5 border-sage-200/60 shadow-sm">
          <UserCheck className="w-6 h-6 text-sage-700" />
          <h3 className="text-lg font-normal text-sage-900">Zero Addiction Loop</h3>
          <p className="text-sm text-sage-700 font-light leading-relaxed">
            No addictive loops, spam notifications, or dark patterns. We welcome you whenever you need space, and celebrate when you disconnect.
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full max-w-6xl flex justify-between items-center py-6 border-t border-sage-200/40 text-xs text-sage-600 font-light z-10">
        <span>© 2026 Serenity. All rights reserved.</span>
        <div className="space-x-4">
          <a href="#" className="hover:text-sage-900 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-sage-900 transition-colors">Crisis Resources</a>
        </div>
      </footer>
    </main>
  );
}