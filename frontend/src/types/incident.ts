export type IncidentStatus = 'open' | 'investigating' | 'identified' | 'monitoring' | 'resolved';
export type IncidentPriority = 'critical' | 'high' | 'medium' | 'low';
export type IncidentCategory =
  | 'infrastructure'
  | 'application'
  | 'database'
  | 'security'
  | 'network'
  | 'third-party';

export interface Note {
  _id: string;
  author: string;
  content: string;
  createdAt: string;
}

export interface ActivityLog {
  _id: string;
  action: string;
  performedBy: string;
  timestamp: string;
}

export interface Incident {
  _id: string;
  incidentId: string;
  title: string;
  status: IncidentStatus;
  priority: IncidentPriority;
  category: IncidentCategory;
  description: string;
  impact: string;
  assignedTeam: string;
  reportedBy: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  notes: Note[];
  activityLog: ActivityLog[];
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ListResponse {
  success: boolean;
  data: Incident[];
  pagination: Pagination;
}

export interface SingleResponse {
  success: boolean;
  data: Incident;
  message?: string;
}
