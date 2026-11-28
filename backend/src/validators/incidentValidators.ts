import { z } from 'zod';
import { IncidentStatus, IncidentPriority, IncidentCategory } from '../models/Incident';

// ─── Create Incident ──────────────────────────────────────────────────────────

export const CreateIncidentSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title must be at most 200 characters')
    .trim(),
  description: z.string().min(10, 'Description must be at least 10 characters').trim(),
  priority: z.enum(IncidentPriority, {
    errorMap: () => ({ message: `Priority must be one of: ${IncidentPriority.join(', ')}` }),
  }),
  category: z.enum(IncidentCategory, {
    errorMap: () => ({ message: `Category must be one of: ${IncidentCategory.join(', ')}` }),
  }),
  impact: z.string().min(5, 'Impact must be at least 5 characters').trim(),
  assignedTeam: z.string().trim().optional().default('Unassigned'),
  reportedBy: z.string().trim().optional().default('System'),
});

// ─── Update Incident ──────────────────────────────────────────────────────────

export const UpdateIncidentSchema = z
  .object({
    status: z.enum(IncidentStatus).optional(),
    priority: z.enum(IncidentPriority).optional(),
    category: z.enum(IncidentCategory).optional(),
    title: z.string().min(3).max(200).trim().optional(),
    description: z.string().min(10).trim().optional(),
    impact: z.string().min(5).trim().optional(),
    assignedTeam: z.string().trim().optional(),
    resolvedAt: z.string().datetime({ offset: true }).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

// ─── Add Note ─────────────────────────────────────────────────────────────────

export const AddNoteSchema = z.object({
  author: z.string().min(1, 'Author is required').trim(),
  content: z.string().min(1, 'Note content is required').trim(),
});

// ─── List Incidents Query ─────────────────────────────────────────────────────

export const ListIncidentsQuerySchema = z.object({
  status: z.enum(IncidentStatus).optional(),
  priority: z.enum(IncidentPriority).optional(),
  team: z.string().trim().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  page: z.coerce.number().int().min(1).optional().default(1),
});

export type CreateIncidentInput = z.infer<typeof CreateIncidentSchema>;
export type UpdateIncidentInput = z.infer<typeof UpdateIncidentSchema>;
export type AddNoteInput = z.infer<typeof AddNoteSchema>;
export type ListIncidentsQuery = z.infer<typeof ListIncidentsQuerySchema>;
