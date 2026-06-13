'use client';

import React, { useEffect, useState } from 'react';
import { Bell, ShieldAlert, CheckCircle, RefreshCw, Send } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';

interface Alert {
  id: string;
  title: string;
  severity: string;
  status: string;
  timestamp: string;
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  // Simulation form states
  const [simTitle, setSimTitle] = useState<string>('Traffic Congestion - Highway Intersection');
  const [simSeverity, setSimSeverity] = useState<string>('MEDIUM');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const fetchAlerts = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/alerts');
      if (!response.ok) {
        throw new Error('Failed to fetch active alert feeds.');
      }
      const data = await response.json();
      setAlerts(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error syncing alert stream database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
    // Auto-refresh feed every 30 seconds
    const interval = setInterval(fetchAlerts, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleResolveAlert = async (id: string) => {
    try {
      const response = await fetch(`/api/alerts/${id}/resolve`, {
        method: 'PATCH',
      });
      if (!response.ok) {
        throw new Error('Failed to resolve alert.');
      }
      fetchAlerts();
    } catch (err: any) {
      alert(err.message || 'Failed to apply resolution.');
    }
  };

  const handleSimulateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: simTitle,
          severity: simSeverity,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to inject simulated alert.');
      }

      setSimTitle('Power Usage High - Grid Sector 2');
      fetchAlerts();
    } catch (err: any) {
      alert(err.message || 'Simulation injection failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Subheader Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-100 uppercase tracking-wide">
            Telemetry Alerts Stream
          </h2>
          <p className="text-xs text-slate-500 font-semibold mt-1">
            Real-time IoT threshold alert triggers and automated sensor warnings.
          </p>
        </div>
        <button
          onClick={fetchAlerts}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-950/20 border border-emerald-500/30 rounded-lg hover:bg-emerald-950/40 hover:text-emerald-300 disabled:opacity-50 transition-all cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Syncing...' : 'Sync Stream'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-500/30 text-rose-400 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Alerts List Table */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
          {loading && alerts.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm font-semibold">
              Querying live feeds...
            </div>
          ) : alerts.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm font-semibold">
              Zero system threshold alarms active. Uptime is nominal.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm text-slate-300">
                <thead className="bg-slate-950/80 text-[10px] uppercase tracking-wider text-slate-500 font-bold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-6">Timestamp</th>
                    <th className="py-3 px-6">Alert Trigger</th>
                    <th className="py-3 px-6">Severity</th>
                    <th className="py-3 px-6">Status</th>
                    <th className="py-3 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {alerts.map((alt) => (
                    <tr key={alt.id} className="hover:bg-slate-950/30 transition-colors">
                      <td className="py-4 px-6 text-xs text-slate-500 font-mono">
                        {new Date(alt.timestamp).toLocaleTimeString('en-US', {
                          hour: 'numeric',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </td>
                      <td className="py-4 px-6 text-slate-200 font-bold">
                        {alt.title}
                      </td>
                      <td className="py-4 px-6">
                        <StatusBadge status={alt.severity} />
                      </td>
                      <td className="py-4 px-6">
                        <StatusBadge status={alt.status} />
                      </td>
                      <td className="py-4 px-6 text-right">
                        {alt.status === 'ACTIVE' ? (
                          <button
                            onClick={() => handleResolveAlert(alt.id)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/20 border border-emerald-500/20 rounded hover:bg-emerald-950/50 transition-colors cursor-pointer"
                          >
                            <CheckCircle className="h-3 w-3" />
                            Acknowledge
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                            Resolved
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Alarm Simulator Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <ShieldAlert className="h-4 w-4 text-emerald-500" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              Sensor Alarm Simulator
            </h3>
          </div>
          <p className="text-xs text-slate-500 font-semibold leading-relaxed">
            Simulate a critical sensor anomaly to test municipal incident responses, notification pathways, and system resilience.
          </p>

          <form onSubmit={handleSimulateAlert} className="space-y-4 pt-2">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Simulated Alert Title
              </label>
              <input
                type="text"
                required
                value={simTitle}
                onChange={(e) => setSimTitle(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-700"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Severity Level
              </label>
              <select
                value={simSeverity}
                onChange={(e) => setSimSeverity(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-slate-700"
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-2 text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/20 border border-emerald-500/30 rounded-lg hover:bg-emerald-950/40 hover:text-emerald-300 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? 'Injecting...' : 'Inject Alarm Trigger'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
