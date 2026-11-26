import ActivityLog, { ActivityEventType, IActivityLog } from '../models/activity.model';

export const createActivityLog = async (data: {
  ticketId: string;
  performedBy: string;
  event: ActivityEventType;
  details?: Record<string, any>;
}): Promise<IActivityLog> => {
  const log = new ActivityLog({
    ticketId: data.ticketId,
    performedBy: data.performedBy,
    event: data.event,
    details: data.details || {},
  });
  return await log.save();
};

export const findActivitiesByTicket = async (ticketId: string): Promise<IActivityLog[]> => {
  return await ActivityLog.find({ ticketId })
    .populate('performedBy', 'name email role')
    .sort({ createdAt: -1 });
};
