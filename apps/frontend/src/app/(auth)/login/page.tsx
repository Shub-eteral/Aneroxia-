'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '../../../stores/authStore';
import { GlassCard } from '../../../components/ui/GlassCard';
import { SerenityLogo } from '../../../components/brand/SerenityLogo';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useAuthStore(state => state.login);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [preferredName, setPreferredName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Trigger anonymous login immediately if requested
  const handleAnonymous = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('http://localhost:8000/api/v1/auth/login/anonymous', {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');

      login(data.access_token, data.user_id, data.preferred_name, true);
      router.push('/companion');
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [login, router]);

  useEffect(() => {
    if (searchParams.get('anonymous') === 'true') {
      handleAnonymous();
    }
  }, [searchParams, handleAnonymous]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const endpoint = isRegistering ? 'register' : 'login';
    const body = isRegistering 
      ? JSON.stringify({ email, password, preferred_name: preferredName })
      : JSON.stringify({ email, password });

    try {
      const res = await fetch(`http://localhost:8000/api/v1/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Authentication failed');

      login(data.access_token, data.user_id, data.preferred_name || 'Friend', false);
      router.push('/companion');
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen relative flex items-center justify-center p-6 bg-gradient-to-b from-[#F7FAF8] via-[#EFF5F1] to-[#E5EFE8] text-sage-900">
      {/* Gentle ambient background glows */}
      <div className="absolute top-10 left-1/4 w-96 h-96 rounded-full bg-sage-200/40 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 rounded-full bg-eucalyptus/20 blur-3xl pointer-events-none" />

      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10">
        <SerenityLogo className="h-20 w-20" priority />
      </div>

      <GlassCard className="w-full max-w-md p-8 relative z-10 border-sage-200/80 shadow-lg bg-white/85">
        <h2 className="text-2xl font-light mb-2 text-center text-sage-950">
          {isRegistering ? 'Create Private Account' : 'Enter the Sanctuary'}
        </h2>
        <p className="text-xs text-sage-600 font-light text-center mb-6">
          Your credentials are cryptographic-hashed and identity remains confidential.
        </p>

        {error && (
          <div className="p-3 mb-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-light">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistering && (
            <div>
              <label className="block text-xs text-sage-700 font-light mb-1.5">Preferred Name</label>
              <input 
                type="text" 
                value={preferredName} 
                onChange={(e) => setPreferredName(e.target.value)} 
                className="w-full px-4 py-3 rounded-2xl glass-input text-sm font-light text-sage-900"
                placeholder="What should we call you?"
                required
              />
            </div>
          )}
          <div>
            <label className="block text-xs text-sage-700 font-light mb-1.5">Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              className="w-full px-4 py-3 rounded-2xl glass-input text-sm font-light text-sage-900"
              placeholder="name@domain.com"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-sage-700 font-light mb-1.5">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full px-4 py-3 rounded-2xl glass-input text-sm font-light text-sage-900"
              placeholder="••••••••"
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3.5 mt-2 rounded-2xl bg-sage-600 hover:bg-sage-700 text-white text-sm font-medium tracking-wide shadow-md shadow-sage-600/20 transition-all"
          >
            {loading ? 'Entering...' : isRegistering ? 'Register & Enter' : 'Enter'}
          </button>
        </form>

        <div className="mt-6 flex flex-col space-y-3 items-center">
          <button 
            onClick={() => setIsRegistering(!isRegistering)} 
            className="text-xs text-sage-700 hover:text-sage-900 font-light hover:underline transition-colors"
          >
            {isRegistering ? 'Already registered? Sign In' : 'New here? Register a private account'}
          </button>
          
          <span className="text-sage-400 text-xs">•</span>

          <button 
            onClick={handleAnonymous} 
            disabled={loading}
            className="text-xs text-sage-600 font-light hover:text-sage-800 transition-colors"
          >
            Continue as Guest (No profile saved)
          </button>
        </div>
      </GlassCard>
    </main>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen relative flex items-center justify-center p-6 bg-[#F7FAF8] text-sage-800">Loading...</div>}>
      <LoginContent />
    </React.Suspense>
  );
}