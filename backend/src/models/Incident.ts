import mongoose, { Document, Schema } from 'mongoose';

// ─── Enums ────────────────────────────────────────────────────────────────────

export const IncidentStatus = ['open', 'investigating', 'identified', 'monitoring', 'resolved'] as const;
export const IncidentPriority = ['critical', 'high', 'medium', 'low'] as const;
export const IncidentCategory = [
  'infrastructure',
  'application',
  'database',
  'security',
  'network',
  'third-party',
] as const;

export type IncidentStatusType = (typeof IncidentStatus)[number];
export type IncidentPriorityType = (typeof IncidentPriority)[number];
export type IncidentCategoryType = (typeof IncidentCategory)[number];

// ─── Sub-document interfaces ──────────────────────────────────────────────────

export interface INote {
  _id: mongoose.Types.ObjectId;
  author: string;
  content: string;
  createdAt: Date;
}

export interface IActivityLog {
  _id: mongoose.Types.ObjectId;
  action: string;
  performedBy: string;
  timestamp: Date;
}

// ─── Main Incident interface ──────────────────────────────────────────────────

export interface IIncident extends Document {
  incidentId: string;
  title: string;
  status: IncidentStatusType;
  priority: IncidentPriorityType;
  category: IncidentCategoryType;
  description: string;
  impact: string;
  assignedTeam: string;
  reportedBy: string;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt: Date | null;
  notes: INote[];
  activityLog: IActivityLog[];
}

// ─── Sub-document schemas ─────────────────────────────────────────────────────

const NoteSchema = new Schema<INote>(
  {
    author: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    action: { type: String, required: true },
    performedBy: { type: String, required: true, default: 'System' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: true }
);

// ─── Counter helper for incidentId ───────────────────────────────────────────

const CounterSchema = new Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});
const Counter = mongoose.model('Counter', CounterSchema);

// ─── Main Incident schema ─────────────────────────────────────────────────────

const IncidentSchema = new Schema<IIncident>(
  {
    incidentId: { type: String, unique: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    status: {
      type: String,
      enum: IncidentStatus,
      default: 'open',
      index: true,
    },
    priority: {
      type: String,
      enum: IncidentPriority,
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: IncidentCategory,
      required: true,
    },
    description: { type: String, required: true, trim: true },
    impact: { type: String, required: true, trim: true },
    assignedTeam: { type: String, default: 'Unassigned', trim: true },
    reportedBy: { type: String, default: 'System', trim: true },
    resolvedAt: { type: Date, default: null },
    notes: { type: [NoteSchema], default: [] },
    activityLog: { type: [ActivityLogSchema], default: [] },
  },
  {
    timestamps: true, // auto-manages createdAt + updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Auto-increment incidentId before save ────────────────────────────────────

IncidentSchema.pre('save', async function (next) {
  if (this.isNew) {
    const counter = await Counter.findByIdAndUpdate(
      'incidentId',
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    const seq = counter?.seq ?? 1;
    this.incidentId = `INC-${String(seq).padStart(4, '0')}`;
  }
  next();
});

// ─── Indexes ──────────────────────────────────────────────────────────────────

IncidentSchema.index({ createdAt: -1 });
IncidentSchema.index({ status: 1, priority: 1 });

// ─── Model export ─────────────────────────────────────────────────────────────

export const Incident = mongoose.model<IIncident>('Incident', IncidentSchema);
export { Counter };
