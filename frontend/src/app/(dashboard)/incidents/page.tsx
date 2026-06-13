'use client';

import React, { useEffect, useState } from 'react';
import { Search, Plus, Edit2, Trash2, X, AlertOctagon, CheckCircle } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';

interface Incident {
  id: string;
  title: string;
  description: string;
  severity: string;
  status: string;
  createdAt: string;
}

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [isEditOpen, setIsEditOpen] = useState<boolean>(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState<boolean>(false);

  // Form states
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [formTitle, setFormTitle] = useState<string>('');
  const [formDescription, setFormDescription] = useState<string>('');
  const [formSeverity, setFormSeverity] = useState<string>('MEDIUM');
  const [formStatus, setFormStatus] = useState<string>('OPEN');

  const fetchIncidents = async (searchVal = '') => {
    setLoading(true);
    try {
      const queryParam = searchVal ? `?search=${encodeURIComponent(searchVal)}` : '';
      const response = await fetch(`/api/incidents${queryParam}`);
      if (!response.ok) {
        throw new Error('Failed to retrieve incident logs.');
      }
      const data = await response.json();
      setIncidents(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error syncing incident log database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchIncidents(search);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formTitle,
          description: formDescription,
          severity: formSeverity,
          status: formStatus,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create incident entry.');
      }

      setIsCreateOpen(false);
      resetForm();
      fetchIncidents(search);
    } catch (err: any) {
      alert(err.message || 'Failed to file incident.');
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident) return;
    try {
      const response = await fetch(`/api/incidents/${selectedIncident.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formTitle,
          description: formDescription,
          severity: formSeverity,
          status: formStatus,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update incident details.');
      }

      setIsEditOpen(false);
      resetForm();
      fetchIncidents(search);
    } catch (err: any) {
      alert(err.message || 'Failed to apply updates.');
    }
  };

  const handleDeleteSubmit = async () => {
    if (!selectedIncident) return;
    try {
      const response = await fetch(`/api/incidents/${selectedIncident.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete incident entry.');
      }

      setIsDeleteOpen(false);
      resetForm();
      fetchIncidents(search);
    } catch (err: any) {
      alert(err.message || 'Failed to destroy entry.');
    }
  };

  const openCreateModal = () => {
    resetForm();
    setIsCreateOpen(true);
  };

  const openEditModal = (incident: Incident) => {
    setSelectedIncident(incident);
    setFormTitle(incident.title);
    setFormDescription(incident.description);
    setFormSeverity(incident.severity);
    setFormStatus(incident.status);
    setIsEditOpen(true);
  };

  const openDeleteModal = (incident: Incident) => {
    setSelectedIncident(incident);
    setIsDeleteOpen(true);
  };

  const resetForm = () => {
    setSelectedIncident(null);
    setFormTitle('');
    setFormDescription('');
    setFormSeverity('MEDIUM');
    setFormStatus('OPEN');
  };

  return (
    <div className="space-y-6">
      {/* Subheader Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-100 uppercase tracking-wide">
            Incident Control Center
          </h2>
          <p className="text-xs text-slate-500 font-semibold mt-1">
            Dispatch, update, and review live emergency/operational incident reports.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-950/20 border border-emerald-500/30 rounded-lg hover:bg-emerald-950/40 hover:text-emerald-300 transition-all cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          File Incident
        </button>
      </div>

      {/* Search Filter Bar */}
      <form onSubmit={handleSearchSubmit} className="flex gap-3 max-w-lg">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search by title, description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-700 font-medium"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-300 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 hover:text-slate-100 transition-colors cursor-pointer"
        >
          Query
        </button>
      </form>

      {/* Incident List Table */}
      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-500/30 text-rose-400 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        {loading ? (
          <div className="p-8 text-center text-slate-500 text-sm font-semibold">
            Querying active logs...
          </div>
        ) : incidents.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm font-semibold">
            No incident reports found matching search queries.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm text-slate-300">
              <thead className="bg-slate-950/80 text-[10px] uppercase tracking-wider text-slate-500 font-bold border-b border-slate-800">
                <tr>
                  <th className="py-3 px-6">Filed Time</th>
                  <th className="py-3 px-6">Incident Title</th>
                  <th className="py-3 px-6">Severity</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {incidents.map((inc) => (
                  <tr key={inc.id} className="hover:bg-slate-950/30 transition-colors">
                    <td className="py-4 px-6 text-xs text-slate-500 font-mono">
                      {new Date(inc.createdAt).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-200">{inc.title}</div>
                      <div className="text-xs text-slate-500 line-clamp-1 mt-0.5 font-normal">
                        {inc.description}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <StatusBadge status={inc.severity} />
                    </td>
                    <td className="py-4 px-6">
                      <StatusBadge status={inc.status} />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        {inc.status !== 'RESOLVED' && (
                          <button
                            onClick={async () => {
                              try {
                                const response = await fetch(`/api/incidents/${inc.id}`, {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ status: 'RESOLVED' }),
                                });
                                if (response.ok) {
                                  fetchIncidents(search);
                                }
                              } catch (err) {
                                console.error('Error resolving incident:', err);
                              }
                            }}
                            className="p-1 text-emerald-500 hover:text-emerald-400 hover:bg-slate-850 rounded transition-colors cursor-pointer"
                            title="Quick Resolve Incident"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => openEditModal(inc)}
                          className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors cursor-pointer"
                          title="Edit Incident Details"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openDeleteModal(inc)}
                          className="p-1 text-rose-500/80 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors cursor-pointer"
                          title="Purge Incident"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                Log New Incident Entry
              </h3>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4 flex-1">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-700"
                  placeholder="E.g., Substation Power Outage"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-700 resize-none"
                  placeholder="Describe the failure, affected grids, and action state..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Severity
                  </label>
                  <select
                    value={formSeverity}
                    onChange={(e) => setFormSeverity(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-slate-700"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="CRITICAL">CRITICAL</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-slate-700"
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800/80 mt-6">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/20 border border-emerald-500/30 rounded-lg hover:bg-emerald-950/40 hover:text-emerald-300 transition-colors cursor-pointer"
                >
                  Confirm Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                Modify Incident Configuration
              </h3>
              <button
                onClick={() => setIsEditOpen(false)}
                className="text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 flex-1">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-700 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Severity
                  </label>
                  <select
                    value={formSeverity}
                    onChange={(e) => setFormSeverity(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-slate-700"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="CRITICAL">CRITICAL</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-slate-700"
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800/80 mt-6">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/20 border border-emerald-500/30 rounded-lg hover:bg-emerald-950/40 hover:text-emerald-300 transition-colors cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {isDeleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col">
            <div className="flex items-center gap-3 px-6 py-4 bg-slate-950 border-b border-slate-800">
              <AlertOctagon className="h-5 w-5 text-rose-500" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                Purge Record Warning
              </h3>
            </div>

            <div className="p-6">
              <p className="text-sm text-slate-400 font-semibold leading-relaxed">
                Are you sure you want to purge the incident record{' '}
                <span className="text-slate-200 font-bold">"{selectedIncident?.title}"</span>?
                This action is irreversible and will remove all audit histories.
              </p>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800/80 mt-6">
                <button
                  type="button"
                  onClick={() => setIsDeleteOpen(false)}
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  Keep Record
                </button>
                <button
                  onClick={handleDeleteSubmit}
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-rose-400 bg-rose-950/20 border border-rose-500/30 rounded-lg hover:bg-rose-950/40 hover:text-rose-300 transition-colors cursor-pointer"
                >
                  Purge Entry
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
