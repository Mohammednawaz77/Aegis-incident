import type { IncidentPriority, IncidentStatus } from '../../types/incident';

const PRIORITY_STYLES: Record<IncidentPriority, string> = {
  critical: 'bg-red-500/15 text-red-400 border-red-500/30',
  high: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  medium: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  low: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
};

const STATUS_STYLES: Record<IncidentStatus, string> = {
  open: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  investigating: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  identified: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  monitoring: 'bg-teal-500/15 text-teal-400 border-teal-500/30',
  resolved: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
};

export function PriorityBadge({ priority }: { priority: IncidentPriority }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide border ${PRIORITY_STYLES[priority]}`}
    >
      {priority}
    </span>
  );
}

export function StatusBadge({ status }: { status: IncidentStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}
