import { z } from 'zod';
import client from '../client/apiClient';

export const getIncidentSchema = {
  incidentId: z
    .string()
    .describe('Incident ID (e.g. INC-0001) or MongoDB _id'),
};

export async function getIncident(args: { incidentId: string }) {
  const res = await client.get(`/api/incidents/${args.incidentId}`);
  const inc = res.data.data;

  const notes = inc.notes?.length
    ? inc.notes
        .map((n: any) => `  [${new Date(n.createdAt).toISOString()}] ${n.author}: ${n.content}`)
        .join('\n')
    : '  No notes yet.';

  const log = inc.activityLog?.length
    ? inc.activityLog
        .map((l: any) => `  [${new Date(l.timestamp).toISOString()}] ${l.action} (by ${l.performedBy})`)
        .join('\n')
    : '  No activity logged.';

  return {
    content: [
      {
        type: 'text' as const,
        text: `🔍 ${inc.incidentId}: ${inc.title}

Status   : ${inc.status}
Priority : ${inc.priority.toUpperCase()}
Category : ${inc.category}
Team     : ${inc.assignedTeam}
Reporter : ${inc.reportedBy}
Created  : ${inc.createdAt}
Updated  : ${inc.updatedAt}
${inc.resolvedAt ? `Resolved : ${inc.resolvedAt}` : ''}

📌 Description:
${inc.description}

💥 Impact:
${inc.impact}

📝 Investigation Notes:
${notes}

📜 Activity Log:
${log}`,
      },
    ],
  };
}
