'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { LogOut, User, Terminal, Calendar } from 'lucide-react';

export default function Topbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [username, setUsername] = useState<string>('Operator');
  const [currentTime, setCurrentTime] = useState<string>('');

  // Determine page header title based on route
  const getPageTitle = () => {
    switch (pathname) {
      case '/':
        return 'Operations Dashboard';
      case '/incidents':
        return 'Incident Incident Room';
      case '/alerts':
        return 'Active Alerts Feed';
      case '/services':
        return 'Services Health Monitor';
      default:
        return 'MetroCore Command';
    }
  };

  useEffect(() => {
    // Set formatted live date
    const date = new Date();
    setCurrentTime(
      date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    );

    // Fetch user details
    async function fetchUser() {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const data = await response.json();
          if (data.user?.username) {
            setUsername(data.user.username);
          }
        }
      } catch (err) {
        console.error('Failed to fetch user in Topbar:', err);
      }
    }
    fetchUser();
  }, []);

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      });
      if (response.ok) {
        // Force complete page reload to clear memory and states (security requirement)
        window.location.href = '/login';
      }
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-8 text-slate-100 z-10 sticky top-0">
      {/* Title Area */}
      <div className="flex items-center gap-3">
        <Terminal className="h-5 w-5 text-emerald-500" />
        <h1 className="text-md font-bold uppercase tracking-wider text-slate-200">
          {getPageTitle()}
        </h1>
      </div>

      {/* Stats/User Details */}
      <div className="flex items-center gap-6">
        {/* Time Widget */}
        <div className="hidden md:flex items-center gap-2 text-xs font-semibold text-slate-400 bg-slate-950/40 px-3 py-1.5 rounded border border-slate-800/80">
          <Calendar className="h-3.5 w-3.5 text-emerald-500" />
          <span>{currentTime}</span>
        </div>

        {/* User Card */}
        <div className="flex items-center gap-2 bg-slate-950/60 border border-slate-800 px-3 py-1.5 rounded-lg">
          <div className="h-6 w-6 rounded-full bg-emerald-950 flex items-center justify-center border border-emerald-500/30">
            <User className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <div className="text-xs">
            <span className="font-semibold text-slate-300 capitalize">{username}</span>
            <span className="text-[10px] text-emerald-500 block font-mono">SYS_ADMIN</span>
          </div>
        </div>

        {/* Logout Action */}
        <button
          onClick={handleLogout}
          className="flex items-center justify-center h-9 w-9 rounded-lg border border-rose-950 bg-rose-950/10 hover:bg-rose-950/40 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
          title="Sign out of console"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
