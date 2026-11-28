import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createIncident } from '../api/incidents';
import type { IncidentCategory, IncidentPriority } from '../types/incident';

export function CreateIncident() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<IncidentPriority>('high');
  const [category, setCategory] = useState<IncidentCategory>('application');
  const [impact, setImpact] = useState('');
  const [assignedTeam, setAssignedTeam] = useState('Backend');
  const [reportedBy, setReportedBy] = useState('Dashboard User');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await createIncident({
        title,
        description,
        priority,
        category,
        impact,
        assignedTeam,
        reportedBy,
      });
      navigate(`/incidents/${res.data.incidentId}`);
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Failed to create incident');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Create New Incident</h1>
        <p className="text-sm text-gray-400 mt-1">Log an engineering incident directly into AEGIS</p>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="bg-gray-900/70 border border-gray-800 rounded-xl p-6 space-y-4">
        <div>
          <label className="block text-xs text-gray-400 mb-1">Title *</label>
          <input
            required
            minLength={3}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Production API gateway returning 502"
            className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-100"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Priority *</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as IncidentPriority)}
              className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-100"
            >
              <option value="critical">critical</option>
              <option value="high">high</option>
              <option value="medium">medium</option>
              <option value="low">low</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as IncidentCategory)}
              className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-100"
            >
              <option value="application">application</option>
              <option value="infrastructure">infrastructure</option>
              <option value="database">database</option>
              <option value="security">security</option>
              <option value="network">network</option>
              <option value="third-party">third-party</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs text-gray-400 mb-1">Description *</label>
          <textarea
            required
            minLength={10}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detailed description of symptoms, error rates, and timestamps..."
            className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-100"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-400 mb-1">Impact *</label>
          <textarea
            required
            minLength={5}
            rows={2}
            value={impact}
            onChange={(e) => setImpact(e.target.value)}
            placeholder="Who or what is affected..."
            className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-100"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Assigned Team</label>
            <input
              value={assignedTeam}
              onChange={(e) => setAssignedTeam(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-100"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Reported By</label>
            <input
              value={reportedBy}
              onChange={(e) => setReportedBy(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-100"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/incidents')}
            className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm text-gray-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm font-medium text-white"
          >
            {submitting ? 'Creating...' : 'Create Incident'}
          </button>
        </div>
      </form>
    </div>
  );
}
