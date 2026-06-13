'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, User, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!username || !password) {
      setError('Please enter both username and password.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Invalid username or password.');
      }

      // Successful login: redirect to dashboard
      // Next.js middleware will automatically allow navigation since the HttpOnly cookie is set
      router.push('/');
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
      {/* Cyber Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Login Card */}
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-8 z-10 flex flex-col items-center">
        {/* Console Brand */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <ShieldCheck className="h-10 w-10 text-emerald-500" />
          <div className="text-left">
            <span className="text-2xl font-black tracking-wider text-slate-100 uppercase block">
              Metro<span className="text-emerald-500">Core</span>
            </span>
            <span className="text-[10px] text-slate-500 font-mono tracking-widest block uppercase font-bold">
              Urban Control Platform
            </span>
          </div>
        </div>

        {/* Console Message */}
        <div className="w-full text-center mb-6 bg-slate-950/50 border border-slate-800/80 p-3.5 rounded-lg">
          <span className="text-xs text-slate-400 font-semibold block leading-relaxed">
            Restricted Operator Console Access. Please authenticate using authorized credentials.
          </span>
        </div>

        {error && (
          <div className="w-full mb-6 p-3.5 bg-rose-950/30 border border-rose-500/30 rounded-lg text-rose-400 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="w-full space-y-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Username
            </label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-700 font-medium"
                placeholder="Operator ID"
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-700 font-medium"
                placeholder="••••••••"
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 mt-6 text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950/20 border border-emerald-500/30 rounded-lg hover:bg-emerald-950/40 hover:text-emerald-300 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? 'Authorizing Console...' : 'Initiate Session'}
          </button>
        </form>
      </div>
    </main>
  );
}
