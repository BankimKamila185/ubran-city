'use client';

import React, { useEffect, useState } from 'react';
import { Activity, AlertOctagon, BellRing, CheckCircle, RefreshCw, Clock, MapPin, Thermometer, Droplets, Wind, Compass } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import DashboardChart from '@/components/DashboardChart';
import dynamic from 'next/dynamic';

const MumbaiMap = dynamic(() => import('@/components/MumbaiMap'), { ssr: false });

interface Stats {
  totalServices: number;
  activeIncidents: number;
  openAlerts: number;
  resolvedIncidents: number;
}

interface Service {
  id: string;
  name: string;
  status: string;
  uptime: number;
  responseTime: number;
  updatedAt: string;
}

interface MumbaiTelemetry {
  aqi: number;
  pm25: number;
  pm10: number;
  temperature: number;
  humidity: number;
  windSpeed: number;
  status: string;
  lastUpdated: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalServices: 0,
    activeIncidents: 0,
    openAlerts: 0,
    resolvedIncidents: 0,
  });
  const [services, setServices] = useState<Service[]>([]);
  const [mumbai, setMumbai] = useState<MumbaiTelemetry | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/dashboard/stats');
      if (!response.ok) {
        throw new Error('Failed to retrieve console statistics.');
      }
      const data = await response.json();
      setStats(data.stats);
      setServices(data.services);
      if (data.mumbai) {
        setMumbai(data.mumbai);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error syncing command stats.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // Auto sync stats every 60 seconds
    const interval = setInterval(fetchDashboardData, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-8">
      {/* Console Subheader bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-100 uppercase tracking-wide">
            Console Overview
          </h2>
          <p className="text-xs text-slate-500 font-semibold mt-1">
            Real-time urban telemetry and incident status console.
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-950/20 border border-emerald-500/30 rounded-lg hover:bg-emerald-950/40 hover:text-emerald-300 disabled:opacity-50 transition-all cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Syncing...' : 'Sync Console'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-500/30 text-rose-400 rounded-lg text-sm font-semibold">
          Error: {error}
        </div>
      )}

      {/* 4 Statistics Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Services */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
              Total Services
            </span>
            <span className="text-3xl font-extrabold text-slate-100 font-mono">
              {stats.totalServices}
            </span>
          </div>
          <div className="h-10 w-10 bg-slate-950 rounded-lg flex items-center justify-center border border-slate-800">
            <Activity className="h-5 w-5 text-emerald-500" />
          </div>
        </div>

        {/* Active Incidents */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
              Active Incidents
            </span>
            <span className="text-3xl font-extrabold text-slate-100 font-mono">
              {stats.activeIncidents}
            </span>
          </div>
          <div className="h-10 w-10 bg-slate-950 rounded-lg flex items-center justify-center border border-slate-800">
            <AlertOctagon className="h-5 w-5 text-rose-500" />
          </div>
        </div>

        {/* Open Alerts */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
              Open System Alerts
            </span>
            <span className="text-3xl font-extrabold text-slate-100 font-mono">
              {stats.openAlerts}
            </span>
          </div>
          <div className="h-10 w-10 bg-slate-950 rounded-lg flex items-center justify-center border border-slate-800">
            <BellRing className="h-5 w-5 text-amber-500 animate-pulse" />
          </div>
        </div>

        {/* Resolved Incidents */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
              Resolved Incidents
            </span>
            <span className="text-3xl font-extrabold text-slate-100 font-mono">
              {stats.resolvedIncidents}
            </span>
          </div>
          <div className="h-10 w-10 bg-slate-950 rounded-lg flex items-center justify-center border border-slate-800">
            <CheckCircle className="h-5 w-5 text-emerald-400" />
          </div>
        </div>
      </div>

      {/* Mumbai Operations Centre Live Telemetry Widget */}
      {mumbai && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          {/* Cyber glowing line */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500/80 via-teal-500/50 to-transparent" />
          
          <div className="space-y-2 max-w-md">
            <div className="flex items-center gap-2">
              <MapPin className="h-4.5 w-4.5 text-emerald-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                Mumbai Operations Centre
              </h3>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </div>
            <p className="text-xs text-slate-500 font-semibold leading-relaxed">
              Tracking live telemetry feed from Mumbai Core IoT stations (19.0760° N, 72.8777° E).
            </p>
            <div className="text-[10px] text-slate-600 font-mono">
              Last Telemetry Sync: {new Date(mumbai.lastUpdated).toLocaleTimeString()}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 flex-1 max-w-2xl">
            {/* Live AQI */}
            <div className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-lg flex items-center gap-3">
              <div className="h-9 w-9 bg-slate-950 rounded flex items-center justify-center border border-slate-800 shrink-0">
                <Compass className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="min-w-0">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Live AQI</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-sm font-bold text-slate-200 font-mono">{mumbai.aqi}</span>
                  <StatusBadge status={mumbai.status} />
                </div>
              </div>
            </div>

            {/* Live Temp */}
            <div className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-lg flex items-center gap-3">
              <div className="h-9 w-9 bg-slate-950 rounded flex items-center justify-center border border-slate-800 shrink-0">
                <Thermometer className="h-4 w-4 text-emerald-500" />
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Temperature</span>
                <span className="text-sm font-bold text-slate-200 font-mono block mt-0.5">{mumbai.temperature}°C</span>
              </div>
            </div>

            {/* Live Humidity */}
            <div className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-lg flex items-center gap-3">
              <div className="h-9 w-9 bg-slate-950 rounded flex items-center justify-center border border-slate-800 shrink-0">
                <Droplets className="h-4 w-4 text-emerald-500" />
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Humidity</span>
                <span className="text-sm font-bold text-slate-200 font-mono block mt-0.5">{mumbai.humidity}%</span>
              </div>
            </div>

            {/* Live Wind Speed */}
            <div className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-lg flex items-center gap-3">
              <div className="h-9 w-9 bg-slate-950 rounded flex items-center justify-center border border-slate-800 shrink-0">
                <Wind className="h-4 w-4 text-emerald-500" />
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Wind Speed</span>
                <span className="text-sm font-bold text-slate-200 font-mono block mt-0.5">{mumbai.windSpeed} km/h</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live Operations Map */}
      <MumbaiMap />

      {/* Services Status Overview Cards */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">
          City Operations Core Overview
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service) => (
            <div
              key={service.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-5 shadow-lg flex flex-col justify-between h-40 transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-200 tracking-wide uppercase">
                    {service.name}
                  </h4>
                  <span className="text-[10px] text-slate-500 font-semibold block mt-0.5">
                    ID: {service.id.slice(0, 8)}...
                  </span>
                </div>
                <StatusBadge status={service.status} />
              </div>

              <div className="border-t border-slate-800/80 pt-4 flex items-center justify-between mt-4">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
                  <Clock className="h-3.5 w-3.5 text-slate-500" />
                  <span>Last Sync:</span>
                </div>
                <span className="text-xs text-slate-300 font-mono font-medium">
                  {new Date(service.updatedAt).toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Performance Charts Section */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">
          Telemetry & Performance Analysis
        </h3>
        <DashboardChart />
      </div>
    </div>
  );
}
