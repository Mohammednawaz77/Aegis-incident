import { z } from 'zod';
import client from '../client/apiClient';

export const listIncidentsSchema = {
  status: z
    .enum(['open', 'investigating', 'identified', 'monitoring', 'resolved'])
    .optional()
    .describe('Filter by status'),
  priority: z
    .enum(['critical', 'high', 'medium', 'low'])
    .optional()
    .describe('Filter by priority'),
  team: z.string().optional().describe('Filter by assigned team name'),
  limit: z.number().int().min(1).max(100).optional().describe('Max results (default 20)'),
  page: z.number().int().min(1).optional().describe('Page number (default 1)'),
};

export async function listIncidents(args: {
  status?: string;
  priority?: string;
  team?: string;
  limit?: number;
  page?: number;
}) {
  const params = new URLSearchParams();
  if (args.status) params.set('status', args.status);
  if (args.priority) params.set('priority', args.priority);
  if (args.team) params.set('team', args.team);
  if (args.limit) params.set('limit', String(args.limit));
  if (args.page) params.set('page', String(args.page));

  const res = await client.get(`/api/incidents?${params.toString()}`);
  const { data, pagination } = res.data;

  if (data.length === 0) {
    return { content: [{ type: 'text' as const, text: 'No incidents found matching the given filters.' }] };
  }

  const rows = data
    .map(
      (inc: any) =>
        `• [${inc.incidentId}] ${inc.title}\n  Priority: ${inc.priority.toUpperCase()} | Status: ${inc.status} | Team: ${inc.assignedTeam}`
    )
    .join('\n\n');

  return {
    content: [
      {
        type: 'text' as const,
        text: `📋 Incidents (${pagination.total} total, page ${pagination.page}/${pagination.totalPages}):\n\n${rows}`,
      },
    ],
  };
}
