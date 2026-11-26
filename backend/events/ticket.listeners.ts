import { ticketEmitter, TicketEventPayloads } from './ticket.events';
import { createActivityLog } from '../dao/activity.dao';

export const registerTicketEventListeners = (): void => {
  ticketEmitter.on('TICKET_CREATED', async (payload: TicketEventPayloads['TICKET_CREATED']) => {
    try {
      await createActivityLog({
        ticketId: payload.ticketId,
        performedBy: payload.performedBy,
        event: 'TICKET_CREATED',
        details: {
          title: payload.title,
          priority: payload.priority,
          category: payload.category,
        },
      });
      console.log(`[Event: TICKET_CREATED] Ticket #${payload.ticketId} created by User #${payload.performedBy}`);
      console.log(`[Email Dispatcher] Mock email sent to Support Team: New ticket #${payload.ticketId} [${payload.priority}]`);
    } catch (error: any) {
      console.error(`[Event Error] Failed to process TICKET_CREATED:`, error.message);
    }
  });

  ticketEmitter.on('TICKET_UPDATED', async (payload: TicketEventPayloads['TICKET_UPDATED']) => {
    try {
      await createActivityLog({
        ticketId: payload.ticketId,
        performedBy: payload.performedBy,
        event: 'TICKET_UPDATED',
        details: payload.changes,
      });
      console.log(`[Event: TICKET_UPDATED] Ticket #${payload.ticketId} updated by User #${payload.performedBy}`);
      console.log(`[Email Dispatcher] Mock email sent to Ticket Stakeholders: Ticket #${payload.ticketId} details updated`);
    } catch (error: any) {
      console.error(`[Event Error] Failed to process TICKET_UPDATED:`, error.message);
    }
  });

  ticketEmitter.on('STATUS_CHANGED', async (payload: TicketEventPayloads['STATUS_CHANGED']) => {
    try {
      await createActivityLog({
        ticketId: payload.ticketId,
        performedBy: payload.performedBy,
        event: 'STATUS_CHANGED',
        details: {
          oldStatus: payload.oldStatus,
          newStatus: payload.newStatus,
        },
      });
      console.log(
        `[Event: STATUS_CHANGED] Ticket #${payload.ticketId} status changed from ${payload.oldStatus} to ${payload.newStatus} by Admin #${payload.performedBy}`
      );
      console.log(`[Email Dispatcher] Mock email sent to Ticket Creator: Status changed to ${payload.newStatus}`);

      if (payload.newStatus === 'Resolved') {
        ticketEmitter.emitEvent('TICKET_RESOLVED', {
          ticketId: payload.ticketId,
          performedBy: payload.performedBy,
          resolvedAt: new Date(),
        });
      }
    } catch (error: any) {
      console.error(`[Event Error] Failed to process STATUS_CHANGED:`, error.message);
    }
  });

  ticketEmitter.on('COMMENT_ADDED', async (payload: TicketEventPayloads['COMMENT_ADDED']) => {
    try {
      await createActivityLog({
        ticketId: payload.ticketId,
        performedBy: payload.performedBy,
        event: 'COMMENT_ADDED',
        details: {
          commentSnippet: payload.commentSnippet,
        },
      });
      console.log(`[Event: COMMENT_ADDED] Comment added to Ticket #${payload.ticketId} by User #${payload.performedBy}`);
      console.log(`[Email Dispatcher] Mock email sent to User/Agent: New reply on Ticket #${payload.ticketId}`);
    } catch (error: any) {
      console.error(`[Event Error] Failed to process COMMENT_ADDED:`, error.message);
    }
  });

  ticketEmitter.on('TICKET_RESOLVED', async (payload: TicketEventPayloads['TICKET_RESOLVED']) => {
    try {
      await createActivityLog({
        ticketId: payload.ticketId,
        performedBy: payload.performedBy,
        event: 'TICKET_RESOLVED',
        details: {
          resolvedAt: payload.resolvedAt,
        },
      });
      console.log(`[Event: TICKET_RESOLVED] Ticket #${payload.ticketId} marked as RESOLVED by #${payload.performedBy}`);
      console.log(`[Email Dispatcher] Resolution email & feedback survey sent to Ticket Creator for Ticket #${payload.ticketId}`);
    } catch (error: any) {
      console.error(`[Event Error] Failed to process TICKET_RESOLVED:`, error.message);
    }
  });

  console.log('[Events] All ticket event listeners initialized successfully.');
};
