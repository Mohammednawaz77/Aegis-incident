import { z } from 'zod';
import client from '../client/apiClient';

export const createIncidentSchema = {
  title: z.string().min(3).max(200).describe('Short incident title'),
  description: z.string().min(10).describe('Full description of what is happening'),
  priority: z
    .enum(['critical', 'high', 'medium', 'low'])
    .describe('Incident priority level'),
  category: z
    .enum(['infrastructure', 'application', 'database', 'security', 'network', 'third-party'])
    .describe('Incident category'),
  impact: z.string().min(5).describe('Who or what is affected'),
  assignedTeam: z.string().optional().describe('Team to assign the incident to'),
  reportedBy: z.string().optional().describe('Who is reporting (defaults to Claude)'),
};

export async function createIncident(args: {
  title: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: 'infrastructure' | 'application' | 'database' | 'security' | 'network' | 'third-party';
  impact: string;
  assignedTeam?: string;
  reportedBy?: string;
}) {
  const payload = { reportedBy: 'Claude', ...args };
  const res = await client.post('/api/incidents', payload);
  const inc = res.data.data;
  return {
    content: [
      {
        type: 'text' as const,
        text: `✅ Incident created successfully!\n\nID: ${inc.incidentId}\nTitle: ${inc.title}\nPriority: ${inc.priority.toUpperCase()}\nStatus: ${inc.status}\nTeam: ${inc.assignedTeam}\nCategory: ${inc.category}\nCreated: ${inc.createdAt}\n\nView it on the dashboard or use get_incident("${inc.incidentId}") for full details.`,
      },
    ],
  };
}
