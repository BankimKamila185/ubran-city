'use client';

import React, { useEffect, useState } from 'react';
import { Activity, Radio, RefreshCw, Cpu, Gauge } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';

interface Service {
  id: string;
  name: string;
  status: string;
  uptime: number;
  responseTime: number;
  updatedAt: string;
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  // Selected service for overrides
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [simStatus, setSimStatus] = useState<string>('HEALTHY');
  const [simLatency, setSimLatency] = useState<number>(100);
  const [simUptime, setSimUptime] = useState<number>(99.5);
  const [updating, setUpdating] = useState<boolean>(false);

  const fetchServices = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/services');
      if (!response.ok) {
        throw new Error('Failed to retrieve core service statuses.');
      }
      const data = await response.json();
      setServices(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error syncing service monitor database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleSelectService = (srv: Service) => {
    setSelectedService(srv);
    setSimStatus(srv.status);
    setSimLatency(srv.responseTime);
    setSimUptime(srv.uptime);
  };

  const handleApplyOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;
    setUpdating(true);
    try {
      const response = await fetch(`/api/services/${selectedService.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: simStatus,
          uptime: simUptime,
          responseTime: simLatency,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to apply metrics override.');
      }

      setSelectedService(null);
      fetchServices();
    } catch (err: any) {
      alert(err.message || 'Override adjustment failed.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Subheader Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-100 uppercase tracking-wide">
            Telemetry Services Diagnostics
          </h2>
          <p className="text-xs text-slate-500 font-semibold mt-1">
            Analyze response times, uptime ratios, and health of core municipal grids.
          </p>
        </div>
        <button
          onClick={fetchServices}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-950/20 border border-emerald-500/30 rounded-lg hover:bg-emerald-950/40 hover:text-emerald-300 disabled:opacity-50 transition-all cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Syncing...' : 'Sync Telemetry'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-500/30 text-rose-400 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Services Health Grid */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {loading && services.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm font-semibold col-span-2">
              Syncing core diagnostics...
            </div>
          ) : (
            services.map((srv) => (
              <div
                key={srv.id}
                onClick={() => handleSelectService(srv)}
                className={`bg-slate-900 border hover:border-slate-700 rounded-xl p-5 shadow-lg flex flex-col justify-between h-48 transition-all cursor-pointer group ${
                  selectedService?.id === srv.id ? 'ring-2 ring-emerald-500 border-emerald-500' : 'border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 bg-slate-950 rounded border border-slate-800 flex items-center justify-center">
                      <Cpu className="h-4 w-4 text-emerald-500 group-hover:animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-200 tracking-wide uppercase">
                        {srv.name}
                      </h4>
                      <span className="text-[9px] text-slate-600 font-mono block mt-0.5">
                        {srv.id}
                      </span>
                    </div>
                  </div>
                  <StatusBadge status={srv.status} />
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-slate-800/80 pt-4 mt-4">
                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
                      Target Uptime
                    </span>
                    <span className="text-md font-bold text-slate-200 font-mono">
                      {srv.uptime.toFixed(2)}%
                    </span>
                  </div>

                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
                      Latency
                    </span>
                    <span className="text-md font-bold text-slate-200 font-mono">
                      {srv.responseTime}ms
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Telemetry Override Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Radio className="h-4 w-4 text-emerald-500" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              Console Sensor Overrides
            </h3>
          </div>

          {!selectedService ? (
            <p className="text-xs text-slate-500 font-semibold leading-relaxed">
              Select a core service grid card from the list to toggle status or adjust telemetry thresholds manually.
            </p>
          ) : (
            <form onSubmit={handleApplyOverride} className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase">
                  Service Selected:
                </span>
                <span className="text-xs font-bold text-slate-200 uppercase bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {selectedService.name}
                </span>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Set Health Status
                </label>
                <select
                  value={simStatus}
                  onChange={(e) => setSimStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-slate-700"
                >
                  <option value="HEALTHY">HEALTHY</option>
                  <option value="WARNING">WARNING</option>
                  <option value="CRITICAL">CRITICAL</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Latency (ms)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={simLatency}
                    onChange={(e) => setSimLatency(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-slate-700"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Uptime (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    required
                    value={simUptime}
                    onChange={(e) => setSimUptime(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-slate-700"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  className="flex-1 py-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-slate-200 border border-slate-800 rounded-lg hover:bg-slate-950/50 cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/20 border border-emerald-500/30 rounded-lg hover:bg-emerald-950/40 hover:text-emerald-300 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Gauge className="h-3.5 w-3.5" />
                  {updating ? 'Applying...' : 'Apply Overrides'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
