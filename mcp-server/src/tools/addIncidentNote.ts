import { z } from 'zod';
import client from '../client/apiClient';

export const addIncidentNoteSchema = {
  incidentId: z.string().describe('Incident ID to add the note to (e.g. INC-0001)'),
  author: z.string().describe('Who is adding the note (e.g. "Claude", "Engineer")'),
  content: z.string().min(1).describe('Note body / investigation finding'),
};

export async function addIncidentNote(args: {
  incidentId: string;
  author: string;
  content: string;
}) {
  const res = await client.post(`/api/incidents/${args.incidentId}/notes`, {
    author: args.author,
    content: args.content,
  });
  const inc = res.data.data;
  const latestNote = inc.notes[inc.notes.length - 1];

  return {
    content: [
      {
        type: 'text' as const,
        text: `📝 Note added to ${inc.incidentId}!\n\nAuthor : ${latestNote.author}\nTime   : ${latestNote.createdAt}\nContent: ${latestNote.content}\n\nTotal notes on this incident: ${inc.notes.length}`,
      },
    ],
  };
}
