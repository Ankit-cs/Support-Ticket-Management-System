import {
  createTicket,
  deleteTicketById,
  findTicketById,
  findTickets,
  getTicketStatistics,
  TicketFilterOptions,
  updateTicketById,
} from '../dao/ticket.dao';
import { findActivitiesByTicket } from '../dao/activity.dao';
import { findCommentsByTicket } from '../dao/comment.dao';
import { ticketEmitter } from '../events/ticket.events';
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from '../utils/errorHandler';
import {
  ITicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from '../models/ticket.model';
import { IUser } from '../models/user.model';

export const createNewTicket = async (
  data: {
    title: string;
    description: string;
    category?: TicketCategory;
    priority?: TicketPriority;
  },
  user: IUser
): Promise<ITicket> => {
  if (!data.title || !data.description) {
    throw new BadRequestError('Title and description are required');
  }

  const ticket = await createTicket({
    title: data.title,
    description: data.description,
    category: data.category || 'General',
    priority: data.priority || 'Medium',
    createdBy: user._id.toString(),
  });

  ticketEmitter.emitEvent('TICKET_CREATED', {
    ticketId: ticket._id.toString(),
    performedBy: user._id.toString(),
    title: ticket.title,
    priority: ticket.priority,
    category: ticket.category,
  });

  return ticket;
};

export const listTickets = async (
  user: IUser,
  filters: TicketFilterOptions
) => {
  const options: TicketFilterOptions = { ...filters };
  if (user.role !== 'ADMIN') {
    options.createdBy = user._id.toString();
  }

  return await findTickets(options);
};

export const getTicketDetails = async (ticketId: string, user: IUser) => {
  const ticket = await findTicketById(ticketId);
  if (!ticket) {
    throw new NotFoundError('Support ticket not found');
  }

  const isCreator = ticket.createdBy._id.toString() === user._id.toString();
  const isAdmin = user.role === 'ADMIN';

  if (!isCreator && !isAdmin) {
    throw new ForbiddenError('You do not have permission to view this ticket');
  }

  const [comments, activities] = await Promise.all([
    findCommentsByTicket(ticketId),
    findActivitiesByTicket(ticketId),
  ]);

  return {
    ticket,
    comments,
    activities,
  };
};

export const updateTicket = async (
  ticketId: string,
  updateData: {
    title?: string;
    description?: string;
    category?: TicketCategory;
    priority?: TicketPriority;
  },
  user: IUser
) => {
  const ticket = await findTicketById(ticketId);
  if (!ticket) {
    throw new NotFoundError('Support ticket not found');
  }

  const isCreator = ticket.createdBy._id.toString() === user._id.toString();
  const isAdmin = user.role === 'ADMIN';

  if (!isCreator && !isAdmin) {
    throw new ForbiddenError('You do not have permission to edit this ticket');
  }

  if (!isAdmin && (ticket.status === 'Resolved' || ticket.status === 'Closed')) {
    throw new BadRequestError('Cannot edit a ticket that is already resolved or closed');
  }

  const allowedUpdates: Partial<ITicket> = {};
  if (updateData.title) allowedUpdates.title = updateData.title;
  if (updateData.description) allowedUpdates.description = updateData.description;
  if (updateData.category) allowedUpdates.category = updateData.category;
  if (updateData.priority && isAdmin) allowedUpdates.priority = updateData.priority;

  const updatedTicket = await updateTicketById(ticketId, allowedUpdates);

  ticketEmitter.emitEvent('TICKET_UPDATED', {
    ticketId,
    performedBy: user._id.toString(),
    changes: allowedUpdates,
  });

  return updatedTicket;
};

export const updateTicketStatus = async (
  ticketId: string,
  newStatus: TicketStatus,
  user: IUser
) => {
  const ticket = await findTicketById(ticketId);
  if (!ticket) {
    throw new NotFoundError('Support ticket not found');
  }

  const validStatuses: TicketStatus[] = ['Open', 'In Progress', 'Resolved', 'Closed'];
  if (!validStatuses.includes(newStatus)) {
    throw new BadRequestError(`Invalid status: ${newStatus}`);
  }

  const oldStatus = ticket.status;
  if (oldStatus === newStatus) {
    return ticket;
  }

  const updatedTicket = await updateTicketById(ticketId, { status: newStatus });

  ticketEmitter.emitEvent('STATUS_CHANGED', {
    ticketId,
    performedBy: user._id.toString(),
    oldStatus,
    newStatus,
  });

  return updatedTicket;
};

export const deleteTicket = async (ticketId: string, user: IUser) => {
  const ticket = await findTicketById(ticketId);
  if (!ticket) {
    throw new NotFoundError('Support ticket not found');
  }

  const isCreator = ticket.createdBy._id.toString() === user._id.toString();
  const isAdmin = user.role === 'ADMIN';

  if (!isCreator && !isAdmin) {
    throw new ForbiddenError('You do not have permission to delete this ticket');
  }

  return await deleteTicketById(ticketId);
};

export const getStats = async () => {
  return await getTicketStatistics();
};
