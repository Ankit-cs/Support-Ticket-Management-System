import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export type ActivityEventType =
  | 'TICKET_CREATED'
  | 'TICKET_UPDATED'
  | 'STATUS_CHANGED'
  | 'COMMENT_ADDED'
  | 'TICKET_RESOLVED';

export interface IActivityLog extends Document {
  ticketId: Types.ObjectId;
  performedBy: Types.ObjectId;
  event: ActivityEventType;
  details: Record<string, any>;
  createdAt: Date;
}

const activityLogSchema = new Schema<IActivityLog>(
  {
    ticketId: {
      type: Schema.Types.ObjectId,
      ref: 'Ticket',
      required: true,
      index: true,
    },
    performedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    event: {
      type: String,
      enum: [
        'TICKET_CREATED',
        'TICKET_UPDATED',
        'STATUS_CHANGED',
        'COMMENT_ADDED',
        'TICKET_RESOLVED',
      ],
      required: true,
    },
    details: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

activityLogSchema.index({ ticketId: 1, createdAt: -1 });

const ActivityLog: Model<IActivityLog> = mongoose.model<IActivityLog>(
  'ActivityLog',
  activityLogSchema
);

export default ActivityLog;
