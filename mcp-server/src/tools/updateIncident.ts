import { z } from 'zod';
import client from '../client/apiClient';

export const updateIncidentSchema = {
  incidentId: z.string().describe('Incident ID to update (e.g. INC-0001)'),
  status: z
    .enum(['open', 'investigating', 'identified', 'monitoring', 'resolved'])
    .optional()
    .describe('New status'),
  priority: z.enum(['critical', 'high', 'medium', 'low']).optional().describe('New priority'),
  assignedTeam: z.string().optional().describe('New assigned team'),
  impact: z.string().optional().describe('Updated impact description'),
  title: z.string().optional().describe('Updated title'),
  description: z.string().optional().describe('Updated description'),
  resolvedAt: z.string().optional().describe('ISO timestamp when resolved'),
};

export async function updateIncident(args: {
  incidentId: string;
  status?: string;
  priority?: string;
  assignedTeam?: string;
  impact?: string;
  title?: string;
  description?: string;
  resolvedAt?: string;
}) {
  const { incidentId, ...updates } = args;
  const res = await client.patch(`/api/incidents/${incidentId}`, updates);
  const inc = res.data.data;

  const changes = Object.keys(updates)
    .filter((k) => updates[k as keyof typeof updates] !== undefined)
    .map((k) => `  • ${k}: ${updates[k as keyof typeof updates]}`)
    .join('\n');

  return {
    content: [
      {
        type: 'text' as const,
        text: `✅ Incident ${inc.incidentId} updated successfully!\n\nChanges applied:\n${changes}\n\nCurrent state:\n  Status  : ${inc.status}\n  Priority: ${inc.priority.toUpperCase()}\n  Team    : ${inc.assignedTeam}\n  Updated : ${inc.updatedAt}`,
      },
    ],
  };
}
