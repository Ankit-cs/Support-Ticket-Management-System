import { createComment, findCommentsByTicket } from '../dao/comment.dao';
import { findTicketById } from '../dao/ticket.dao';
import { ticketEmitter } from '../events/ticket.events';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errorHandler';
import { IUser } from '../models/user.model';

export const addCommentToTicket = async (
  ticketId: string,
  content: string,
  user: IUser
) => {
  if (!content || !content.trim()) {
    throw new BadRequestError('Comment content cannot be empty');
  }

  const ticket = await findTicketById(ticketId);
  if (!ticket) {
    throw new NotFoundError('Ticket not found');
  }

  const isCreator = ticket.createdBy._id.toString() === user._id.toString();
  const isAdmin = user.role === 'ADMIN';

  if (!isCreator && !isAdmin) {
    throw new ForbiddenError('You do not have permission to comment on this ticket');
  }

  const comment = await createComment({
    ticketId,
    author: user._id.toString(),
    content: content.trim(),
  });

  const snippet =
    content.length > 50 ? `${content.substring(0, 47)}...` : content;

  ticketEmitter.emitEvent('COMMENT_ADDED', {
    ticketId,
    performedBy: user._id.toString(),
    commentSnippet: snippet,
  });

  return comment;
};

export const getTicketComments = async (ticketId: string, user: IUser) => {
  const ticket = await findTicketById(ticketId);
  if (!ticket) {
    throw new NotFoundError('Ticket not found');
  }

  const isCreator = ticket.createdBy._id.toString() === user._id.toString();
  const isAdmin = user.role === 'ADMIN';

  if (!isCreator && !isAdmin) {
    throw new ForbiddenError('You do not have permission to view comments for this ticket');
  }

  return await findCommentsByTicket(ticketId);
};
