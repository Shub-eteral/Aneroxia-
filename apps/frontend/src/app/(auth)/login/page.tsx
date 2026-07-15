'use client';
import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '../../../stores/authStore';
import { GlassCard } from '../../../components/ui/GlassCard';
import { Heart } from 'lucide-react';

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
  useEffect(() => {
    if (searchParams.get('anonymous') === 'true') {
      handleAnonymous();
    }
  }, [searchParams]);

  const handleAnonymous = async () => {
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
  };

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
    <main className="min-h-screen relative flex items-center justify-center p-6 bg-[#0B071E]">
      <div className="absolute top-10 left-1/2 -translate-x-1/2 flex items-center space-x-3 z-10">
        <Heart className="w-6 h-6 text-purple-400 fill-purple-400/20" />
        <span className="text-xl font-medium tracking-wide">Serenity</span>
      </div>

      <GlassCard className="w-full max-w-md p-8 relative z-10">
        <h2 className="text-2xl font-light mb-2 text-center">
          {isRegistering ? 'Create Private Account' : 'Enter the Sanctuary'}
        </h2>
        <p className="text-xs text-gray-400 font-light text-center mb-6">
          Your credentials are hashed and identity remains strictly confidential.
        </p>

        {error && (
          <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-light">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistering && (
            <div>
              <label className="block text-xs text-gray-400 font-light mb-1.5">Preferred Name</label>
              <input 
                type="text" 
                value={preferredName} 
                onChange={(e) => setPreferredName(e.target.value)} 
                className="w-full px-4 py-3 rounded-2xl glass-input text-sm font-light"
                placeholder="What should we call you?"
                required
              />
            </div>
          )}
          <div>
            <label className="block text-xs text-gray-400 font-light mb-1.5">Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              className="w-full px-4 py-3 rounded-2xl glass-input text-sm font-light"
              placeholder="name@domain.com"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 font-light mb-1.5">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full px-4 py-3 rounded-2xl glass-input text-sm font-light"
              placeholder="••••••••"
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3.5 mt-2 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium tracking-wide transition-all"
          >
            {loading ? 'Entering...' : isRegistering ? 'Register & Enter' : 'Enter'}
          </button>
        </form>

        <div className="mt-6 flex flex-col space-y-3 items-center">
          <button 
            onClick={() => setIsRegistering(!isRegistering)} 
            className="text-xs text-purple-300 font-light hover:underline"
          >
            {isRegistering ? 'Already registered? Sign In' : 'New here? Register a private account'}
          </button>
          
          <span className="text-gray-600 text-xs">or</span>

          <button 
            onClick={handleAnonymous} 
            disabled={loading}
            className="text-xs text-gray-400 font-light hover:text-gray-200"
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
    <React.Suspense fallback={<div className="min-h-screen relative flex items-center justify-center p-6 bg-[#0B071E] text-white">Loading...</div>}>
      <LoginContent />
    </React.Suspense>
  );
}