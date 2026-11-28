import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, MessageSquarePlus, Clock } from 'lucide-react';
import { getIncident, updateIncident, addNote } from '../api/incidents';
import type { Incident, IncidentPriority, IncidentStatus } from '../types/incident';
import { PriorityBadge, StatusBadge } from '../components/Incidents/Badges';

const STATUSES: IncidentStatus[] = ['open', 'investigating', 'identified', 'monitoring', 'resolved'];
const PRIORITIES: IncidentPriority[] = ['critical', 'high', 'medium', 'low'];

export function IncidentDetail() {
  const { id } = useParams<{ id: string }>();
  const [incident, setIncident] = useState<Incident | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Editable fields
  const [status, setStatus] = useState<IncidentStatus>('open');
  const [priority, setPriority] = useState<IncidentPriority>('medium');
  const [assignedTeam, setAssignedTeam] = useState('');
  const [impact, setImpact] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  // Note form
  const [noteAuthor, setNoteAuthor] = useState('Engineer');
  const [noteContent, setNoteContent] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const res = await getIncident(id);
      setIncident(res.data);
      setStatus(res.data.status);
      setPriority(res.data.priority);
      setAssignedTeam(res.data.assignedTeam);
      setImpact(res.data.impact);
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Failed to load incident');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    setSaveMsg('');
    setError('');
    try {
      const payload: Record<string, unknown> = { status, priority, assignedTeam, impact };
      if (status === 'resolved' && incident?.status !== 'resolved') {
        payload.resolvedAt = new Date().toISOString();
      }
      const res = await updateIncident(id, payload);
      setIncident(res.data);
      setSaveMsg('Changes saved to MongoDB.');
      setTimeout(() => setSaveMsg(''), 3000);
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Failed to update incident');
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !noteContent.trim()) return;
    setAddingNote(true);
    setError('');
    try {
      const res = await addNote(id, noteAuthor.trim() || 'Engineer', noteContent.trim());
      setIncident(res.data);
      setNoteContent('');
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Failed to add note');
    } finally {
      setAddingNote(false);
    }
  };

  if (loading) return <div className="p-8 text-gray-400 text-sm">Loading incident...</div>;
  if (!incident) {
    return (
      <div className="space-y-4">
        <Link to="/incidents" className="inline-flex items-center gap-2 text-sm text-indigo-400 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to incidents
        </Link>
        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          {error || 'Incident not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/incidents" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to incidents
        </Link>
        <span className="text-xs text-gray-500">
          Reported by {incident.reportedBy} · {new Date(incident.createdAt).toLocaleString()}
        </span>
      </div>

      <div className="bg-gray-900/70 border border-gray-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-sm px-2.5 py-1 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
            {incident.incidentId}
          </span>
          <PriorityBadge priority={incident.priority} />
          <StatusBadge status={incident.status} />
          <span className="text-xs px-2.5 py-1 rounded bg-gray-800 text-gray-300 capitalize">
            {incident.category}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-white">{incident.title}</h1>
        <p className="text-gray-300 text-sm whitespace-pre-wrap">{incident.description}</p>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">{error}</div>
      )}
      {saveMsg && (
        <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm">
          {saveMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-2 bg-gray-900/70 border border-gray-800 rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-white">Manage Incident</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as IncidentStatus)}
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-100"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as IncidentPriority)}
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-100"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Assigned Team</label>
              <input
                type="text"
                value={assignedTeam}
                onChange={(e) => setAssignedTeam(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Impact</label>
            <textarea
              rows={2}
              value={impact}
              onChange={(e) => setImpact(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-100"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm font-medium text-white"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="bg-gray-900/70 border border-gray-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Clock className="w-4 h-4 text-indigo-400" />
            Activity History
          </div>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {incident.activityLog
              .slice()
              .reverse()
              .map((entry) => (
                <div key={entry._id} className="text-xs border-l-2 border-indigo-500/40 pl-3 py-0.5">
                  <div className="text-gray-200">{entry.action}</div>
                  <div className="text-gray-500 mt-0.5">
                    {entry.performedBy} · {new Date(entry.timestamp).toLocaleString()}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      <div className="bg-gray-900/70 border border-gray-800 rounded-xl p-6 space-y-4">
        <h2 className="font-semibold text-white">Investigation Notes ({incident.notes.length})</h2>
        <div className="space-y-3">
          {incident.notes.length === 0 ? (
            <div className="text-sm text-gray-500">No investigation notes yet.</div>
          ) : (
            incident.notes.map((n) => (
              <div key={n._id} className="p-4 rounded-lg bg-gray-950/70 border border-gray-800">
                <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                  <span className="font-semibold text-indigo-300">{n.author}</span>
                  <span>{new Date(n.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-sm text-gray-200 whitespace-pre-wrap">{n.content}</p>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleAddNote} className="pt-3 border-t border-gray-800 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={noteAuthor}
              onChange={(e) => setNoteAuthor(e.target.value)}
              placeholder="Author"
              className="sm:w-48 px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-100"
            />
            <input
              type="text"
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Add investigation finding or update..."
              className="flex-1 px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-100"
            />
            <button
              type="submit"
              disabled={addingNote || !noteContent.trim()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-sm text-white border border-gray-700"
            >
              <MessageSquarePlus className="w-4 h-4" />
              Add Note
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
