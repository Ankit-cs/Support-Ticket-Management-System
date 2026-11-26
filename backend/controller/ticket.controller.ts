import { Request, Response } from 'express';
import {
  createNewTicket,
  deleteTicket,
  getStats,
  getTicketDetails,
  listTickets,
  updateTicket,
  updateTicketStatus,
} from '../services/ticket.service';
import wrapAsync from '../utils/tryCatchWrapper';

export const create_ticket = wrapAsync(async (req: Request, res: Response) => {
  const { title, description, category, priority } = req.body;
  const ticket = await createNewTicket(
    { title, description, category, priority },
    req.user
  );

  return res.status(201).json({
    success: true,
    message: 'Support ticket created successfully',
    ticket,
  });
});

export const get_tickets = wrapAsync(async (req: Request, res: Response) => {
  const { status, priority, category, search, page, limit, sortBy, sortOrder } =
    req.query;

  const result = await listTickets(req.user, {
    status: status as string,
    priority: priority as string,
    category: category as string,
    search: search as string,
    page: page ? parseInt(page as string, 10) : 1,
    limit: limit ? parseInt(limit as string, 10) : 10,
    sortBy: (sortBy as string) || 'createdAt',
    sortOrder: (sortOrder as 'asc' | 'desc') || 'desc',
  });

  return res.status(200).json({
    success: true,
    ...result,
  });
});

export const get_ticket_by_id = wrapAsync(async (req: Request, res: Response) => {
  const ticketId = Array.isArray(req.params.id) ? req.params.id[0] : (req.params.id as string);
  const result = await getTicketDetails(ticketId, req.user);

  return res.status(200).json({
    success: true,
    ...result,
  });
});

export const update_ticket = wrapAsync(async (req: Request, res: Response) => {
  const ticketId = Array.isArray(req.params.id) ? req.params.id[0] : (req.params.id as string);
  const { title, description, category, priority } = req.body;

  const ticket = await updateTicket(
    ticketId,
    { title, description, category, priority },
    req.user
  );

  return res.status(200).json({
    success: true,
    message: 'Ticket updated successfully',
    ticket,
  });
});

export const update_ticket_status = wrapAsync(async (req: Request, res: Response) => {
  const ticketId = Array.isArray(req.params.id) ? req.params.id[0] : (req.params.id as string);
  const { status } = req.body;

  const ticket = await updateTicketStatus(ticketId, status, req.user);

  return res.status(200).json({
    success: true,
    message: `Ticket status updated to ${status}`,
    ticket,
  });
});

export const delete_ticket = wrapAsync(async (req: Request, res: Response) => {
  const ticketId = Array.isArray(req.params.id) ? req.params.id[0] : (req.params.id as string);
  await deleteTicket(ticketId, req.user);

  return res.status(200).json({
    success: true,
    message: 'Ticket deleted successfully',
  });
});

export const get_ticket_stats = wrapAsync(async (_req: Request, res: Response) => {
  const stats = await getStats();

  return res.status(200).json({
    success: true,
    stats,
  });
});
