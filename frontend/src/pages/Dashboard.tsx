import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Flame, Activity, RefreshCw } from 'lucide-react';
import { listIncidents } from '../api/incidents';
import type { Incident } from '../types/incident';
import { PriorityBadge, StatusBadge } from '../components/Incidents/Badges';

export function Dashboard() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listIncidents({ limit: 50, page: 1 });
      setIncidents(res.data);
      setTotal(res.pagination.total);
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const activeCount = incidents.filter((i) => i.status !== 'resolved').length;
  const criticalCount = incidents.filter((i) => i.priority === 'critical' && i.status !== 'resolved').length;
  const resolvedCount = incidents.filter((i) => i.status === 'resolved').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Incident Intelligence Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">Real-time view of engineering incidents synced with Claude MCP</p>
        </div>
        <div className="flex items-center gap-3">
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

      {error && (
        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Incidents" value={total} icon={Activity} accent="text-indigo-400" />
        <StatCard label="Active Incidents" value={activeCount} icon={AlertTriangle} accent="text-amber-400" />
        <StatCard label="Open Critical" value={criticalCount} icon={Flame} accent="text-red-400" />
        <StatCard label="Resolved" value={resolvedCount} icon={CheckCircle2} accent="text-emerald-400" />
      </div>

      <div className="bg-gray-900/70 border border-gray-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-800 flex items-center justify-between">
          <h2 className="font-semibold text-white">Recent Incidents</h2>
          <Link to="/incidents" className="text-xs text-indigo-400 hover:text-indigo-300">
            View all →
          </Link>
        </div>
        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Loading incidents...</div>
        ) : incidents.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">No incidents found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-900 text-gray-400 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Team</th>
                  <th className="px-5 py-3">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {incidents.slice(0, 8).map((inc) => (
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
                    <td className="px-5 py-3"><PriorityBadge priority={inc.priority} /></td>
                    <td className="px-5 py-3"><StatusBadge status={inc.status} /></td>
                    <td className="px-5 py-3 text-gray-300">{inc.assignedTeam}</td>
                    <td className="px-5 py-3 text-gray-400 text-xs">
                      {new Date(inc.updatedAt).toLocaleString()}
                    </td>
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

function StatCard({ label, value, icon: Icon, accent }: { label: string; value: number; icon: any; accent: string }) {
  return (
    <div className="p-5 rounded-xl bg-gray-900/70 border border-gray-800 flex items-center justify-between">
      <div>
        <div className="text-xs text-gray-400 uppercase tracking-wide">{label}</div>
        <div className="text-3xl font-bold text-white mt-1">{value}</div>
      </div>
      <Icon className={`w-8 h-8 ${accent} opacity-80`} />
    </div>
  );
}
