import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Incident } from '../models/Incident';
import {
  CreateIncidentSchema,
  UpdateIncidentSchema,
  AddNoteSchema,
  ListIncidentsQuerySchema,
} from '../validators/incidentValidators';
import { ZodError } from 'zod';

// ─── Helper ───────────────────────────────────────────────────────────────────

const parseZodError = (err: ZodError) =>
  err.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');

// ─── GET /api/incidents ───────────────────────────────────────────────────────

export const listIncidents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = ListIncidentsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: parseZodError(parsed.error) });
      return;
    }

    const { status, priority, team, limit, page } = parsed.data;
    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (team) filter.assignedTeam = { $regex: team, $options: 'i' };

    const skip = (page - 1) * limit;
    const [incidents, total] = await Promise.all([
      Incident.find(filter)
        .select('-notes -activityLog') // summary view – omit heavy arrays
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Incident.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: incidents,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/incidents/:id ───────────────────────────────────────────────────

export const getIncident = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    // Support both incidentId (INC-0001) and MongoDB _id
    const incident = await Incident.findOne({
      $or: [{ incidentId: id }, { _id: id.match(/^[a-f\d]{24}$/i) ? id : undefined }],
    }).lean();

    if (!incident) {
      res.status(404).json({ success: false, message: `Incident '${id}' not found` });
      return;
    }

    res.json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/incidents ──────────────────────────────────────────────────────

export const createIncident = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = CreateIncidentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: parseZodError(parsed.error) });
      return;
    }

    const data = parsed.data;
    const incident = new Incident({
      ...data,
      activityLog: [
        {
          action: `Incident created with priority '${data.priority}' in category '${data.category}'`,
          performedBy: data.reportedBy ?? 'System',
          timestamp: new Date(),
        },
      ],
    });

    await incident.save();

    res.status(201).json({
      success: true,
      data: incident.toJSON(),
      message: `Incident ${incident.incidentId} created successfully`,
    });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /api/incidents/:id ─────────────────────────────────────────────────

export const updateIncident = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const parsed = UpdateIncidentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: parseZodError(parsed.error) });
      return;
    }

    const incident = await Incident.findOne({
      $or: [{ incidentId: id }, { _id: id.match(/^[a-f\d]{24}$/i) ? id : undefined }],
    });

    if (!incident) {
      res.status(404).json({ success: false, message: `Incident '${id}' not found` });
      return;
    }

    const updates = parsed.data;
    const activityEntries: string[] = [];
    const performedBy = (req.headers['x-performed-by'] as string) || 'System';

    // Track each changed field for the activity log
    if (updates.status && updates.status !== incident.status) {
      activityEntries.push(`Status changed: ${incident.status} → ${updates.status}`);
      incident.status = updates.status;
    }
    if (updates.priority && updates.priority !== incident.priority) {
      activityEntries.push(`Priority changed: ${incident.priority} → ${updates.priority}`);
      incident.priority = updates.priority;
    }
    if (updates.assignedTeam && updates.assignedTeam !== incident.assignedTeam) {
      activityEntries.push(
        `Assigned team changed: ${incident.assignedTeam} → ${updates.assignedTeam}`
      );
      incident.assignedTeam = updates.assignedTeam;
    }
    if (updates.title) {
      activityEntries.push(`Title updated`);
      incident.title = updates.title;
    }
    if (updates.description) {
      activityEntries.push(`Description updated`);
      incident.description = updates.description;
    }
    if (updates.impact) {
      activityEntries.push(`Impact updated`);
      incident.impact = updates.impact;
    }
    if (updates.category) {
      activityEntries.push(`Category changed to '${updates.category}'`);
      incident.category = updates.category;
    }
    if (updates.resolvedAt) {
      incident.resolvedAt = new Date(updates.resolvedAt);
      activityEntries.push(`Incident resolved at ${updates.resolvedAt}`);
    }

    if (activityEntries.length > 0) {
      activityEntries.forEach((action) => {
        incident.activityLog.push({
          _id: new mongoose.Types.ObjectId(),
          action,
          performedBy,
          timestamp: new Date(),
        });
      });
    }

    await incident.save();

    res.json({
      success: true,
      data: incident.toJSON(),
      message: `Incident ${incident.incidentId} updated successfully`,
    });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/incidents/:id/notes ────────────────────────────────────────────

export const addNote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const parsed = AddNoteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: parseZodError(parsed.error) });
      return;
    }

    const incident = await Incident.findOne({
      $or: [{ incidentId: id }, { _id: id.match(/^[a-f\d]{24}$/i) ? id : undefined }],
    });

    if (!incident) {
      res.status(404).json({ success: false, message: `Incident '${id}' not found` });
      return;
    }

    const { author, content } = parsed.data;
    const noteId = new mongoose.Types.ObjectId();

    incident.notes.push({ _id: noteId, author, content, createdAt: new Date() });
    incident.activityLog.push({
      _id: new mongoose.Types.ObjectId(),
      action: `Note added by ${author}`,
      performedBy: author,
      timestamp: new Date(),
    });

    await incident.save();

    res.status(201).json({
      success: true,
      data: incident.toJSON(),
      message: 'Note added successfully',
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/incidents/:id/history ──────────────────────────────────────────

export const getHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const incident = await Incident.findOne(
      { $or: [{ incidentId: id }, { _id: id.match(/^[a-f\d]{24}$/i) ? id : undefined }] },
      { incidentId: 1, title: 1, activityLog: 1 }
    ).lean();

    if (!incident) {
      res.status(404).json({ success: false, message: `Incident '${id}' not found` });
      return;
    }

    res.json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
};
