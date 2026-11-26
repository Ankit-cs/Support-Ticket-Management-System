import { Request, Response } from 'express';
import { addCommentToTicket, getTicketComments } from '../services/comment.service';
import wrapAsync from '../utils/tryCatchWrapper';

export const add_comment = wrapAsync(async (req: Request, res: Response) => {
  const ticketId = Array.isArray(req.params.id) ? req.params.id[0] : (req.params.id as string);
  const { content } = req.body;

  const comment = await addCommentToTicket(ticketId, content, req.user);

  return res.status(201).json({
    success: true,
    message: 'Comment added successfully',
    comment,
  });
});

export const get_ticket_comments = wrapAsync(async (req: Request, res: Response) => {
  const ticketId = Array.isArray(req.params.id) ? req.params.id[0] : (req.params.id as string);
  const comments = await getTicketComments(ticketId, req.user);

  return res.status(200).json({
    success: true,
    comments,
  });
});
