import React from 'react';

type StatusType = 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'LOW' | 'MEDIUM' | 'HIGH' | 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'ACTIVE';

interface StatusBadgeProps {
  status: StatusType | string;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const norm = status.toUpperCase();

  let bg = 'bg-slate-800 text-slate-300 border-slate-700';
  let dotBg = 'bg-slate-400';
  let pulse = false;

  switch (norm) {
    case 'HEALTHY':
    case 'RESOLVED':
      bg = 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30';
      dotBg = 'bg-emerald-500';
      break;
    case 'WARNING':
    case 'MEDIUM':
    case 'IN_PROGRESS':
      bg = 'bg-amber-950/40 text-amber-400 border-amber-500/30';
      dotBg = 'bg-amber-500';
      pulse = true;
      break;
    case 'CRITICAL':
    case 'HIGH':
    case 'OPEN':
    case 'ACTIVE':
      bg = 'bg-rose-950/40 text-rose-400 border-rose-500/30';
      dotBg = 'bg-rose-500';
      pulse = true;
      break;
    case 'LOW':
      bg = 'bg-sky-950/40 text-sky-400 border-sky-500/30';
      dotBg = 'bg-sky-500';
      break;
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${bg}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dotBg} ${pulse ? 'animate-pulse' : ''}`} />
      {norm.replace('_', ' ')}
    </span>
  );
}
