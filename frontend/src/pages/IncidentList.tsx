import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { listIncidents } from '../api/incidents';
import type { Incident } from '../types/incident';
import { PriorityBadge, StatusBadge } from '../components/Incidents/Badges';

const STATUSES = ['', 'open', 'investigating', 'identified', 'monitoring', 'resolved'];
const PRIORITIES = ['', 'critical', 'high', 'medium', 'low'];

export function IncidentList() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [team, setTeam] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string | number> = { limit: 50, page: 1 };
      if (status) params.status = status;
      if (priority) params.priority = priority;
      if (team.trim()) params.team = team.trim();
      const res = await listIncidents(params);
      setIncidents(res.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Failed to load incidents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status, priority]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">All Incidents</h1>
          <p className="text-sm text-gray-400 mt-1">Filter, inspect, and manage engineering incidents</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={load}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm text-gray-200 border border-gray-700"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link
            to="/incidents/new"
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white"
          >
            + New Incident
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 bg-gray-900/70 border border-gray-800 p-4 rounded-xl">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-200"
        >
          <option value="">All Statuses</option>
          {STATUSES.filter(Boolean).map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-200"
        >
          <option value="">All Priorities</option>
          {PRIORITIES.filter(Boolean).map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <input
          type="text"
          value={team}
          onChange={(e) => setTeam(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load()}
          placeholder="Filter by team (Enter)..."
          className="px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-200 flex-1 min-w-[180px]"
        />
        <button
          onClick={load}
          className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm text-gray-200 border border-gray-700"
        >
          Apply
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">{error}</div>
      )}

      <div className="bg-gray-900/70 border border-gray-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Loading incidents...</div>
        ) : incidents.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">No incidents match your filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-900 text-gray-400 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Team</th>
                  <th className="px-5 py-3">Reporter</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {incidents.map((inc) => (
                  <tr key={inc._id} className="hover:bg-gray-800/40">
                    <td className="px-5 py-3 font-mono text-indigo-400">
                      <Link to={`/incidents/${inc.incidentId}`} className="hover:underline">
                        {inc.incidentId}
                      </Link>
                    </td>
                    <td className="px-5 py-3 font-medium text-gray-100">
                      <Link to={`/incidents/${inc.incidentId}`} className="hover:text-indigo-300">
                        {inc.title}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-gray-400 capitalize">{inc.category}</td>
                    <td className="px-5 py-3"><PriorityBadge priority={inc.priority} /></td>
                    <td className="px-5 py-3"><StatusBadge status={inc.status} /></td>
                    <td className="px-5 py-3 text-gray-300">{inc.assignedTeam}</td>
                    <td className="px-5 py-3 text-gray-400">{inc.reportedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
