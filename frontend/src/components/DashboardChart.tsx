'use client';

import React from 'react';
import { Activity, Clock } from 'lucide-react';

export default function DashboardChart() {
  // Mock data for 6-hour system response times
  const responseTimeTrend = [110, 145, 120, 210, 185, 130];
  const chartLabels = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00'];

  // Calculate SVG Points for line chart (width 600, height 180)
  const width = 600;
  const height = 180;
  const padding = 20;

  const maxVal = Math.max(...responseTimeTrend) * 1.2;
  const minVal = Math.min(...responseTimeTrend) * 0.8;

  const points = responseTimeTrend
    .map((val, idx) => {
      const x = padding + (idx * (width - padding * 2)) / (responseTimeTrend.length - 1);
      const y = height - padding - ((val - minVal) * (height - padding * 2)) / (maxVal - minVal);
      return `${x},${y}`;
    })
    .join(' ');

  // SVG Area path points (for gradient background below line)
  const areaPoints = `${padding},${height - padding} ${points} ${width - padding},${height - padding}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Response Time Chart */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-emerald-500" />
            <h3 className="text-sm font-semibold tracking-wider text-slate-300 uppercase">
              Average System Latency (6h)
            </h3>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20">
            Avg: 150ms
          </span>
        </div>

        {/* SVG Render */}
        <div className="w-full overflow-hidden">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid Lines */}
            <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#1e293b" strokeDasharray="3 3" />
            <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="#1e293b" strokeDasharray="3 3" />
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#334155" />

            {/* Area Fill */}
            <polygon points={areaPoints} fill="url(#chartGradient)" />

            {/* Trend Line */}
            <polyline fill="none" stroke="#10b981" strokeWidth="2.5" points={points} className="drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]" />

            {/* Data Dots */}
            {responseTimeTrend.map((val, idx) => {
              const x = padding + (idx * (width - padding * 2)) / (responseTimeTrend.length - 1);
              const y = height - padding - ((val - minVal) * (height - padding * 2)) / (maxVal - minVal);
              return (
                <g key={idx} className="group cursor-pointer">
                  <circle cx={x} cy={y} r="5" fill="#0f172a" stroke="#10b981" strokeWidth="2.5" />
                  <circle cx={x} cy={y} r="9" fill="#10b981" className="opacity-0 hover:opacity-20 transition-opacity" />
                  {/* Tooltip Text */}
                  <text x={x} y={y - 12} textAnchor="middle" className="fill-slate-300 font-mono text-[10px] opacity-0 hover:opacity-100 transition-opacity font-bold">
                    {val}ms
                  </text>
                </g>
              );
            })}

            {/* Labels */}
            {chartLabels.map((label, idx) => {
              const x = padding + (idx * (width - padding * 2)) / (chartLabels.length - 1);
              return (
                <text key={idx} x={x} y={height - 2} textAnchor="middle" className="fill-slate-500 font-mono text-[9px] font-semibold">
                  {label}
                </text>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Resource Allocation / Uptime Progress */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
          <Activity className="h-4 w-4 text-emerald-500" />
          <h3 className="text-sm font-semibold tracking-wider text-slate-300 uppercase">
            Service Target Metrics
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-400 mb-1.5">
              <span>Transport Core Target</span>
              <span className="text-emerald-400 font-mono">99.8% / 99.5%</span>
            </div>
            <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: '99.8%' }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-400 mb-1.5">
              <span>Utility Grid Target</span>
              <span className="text-emerald-400 font-mono">99.5% / 99.0%</span>
            </div>
            <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: '99.5%' }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-400 mb-1.5">
              <span>Emergency Dispatch Target</span>
              <span className="text-amber-400 font-mono">98.7% / 99.5%</span>
            </div>
            <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: '98.7%' }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-400 mb-1.5">
              <span>Environment Air/Water Target</span>
              <span className="text-emerald-400 font-mono">99.9% / 98.5%</span>
            </div>
            <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: '99.9%' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
