import { EventEmitter } from 'events';
import { ActivityEventType } from '../models/activity.model';

export interface TicketEventPayloads {
  TICKET_CREATED: {
    ticketId: string;
    performedBy: string;
    title: string;
    priority: string;
    category: string;
  };
  TICKET_UPDATED: {
    ticketId: string;
    performedBy: string;
    changes: Record<string, any>;
  };
  STATUS_CHANGED: {
    ticketId: string;
    performedBy: string;
    oldStatus: string;
    newStatus: string;
  };
  COMMENT_ADDED: {
    ticketId: string;
    performedBy: string;
    commentSnippet: string;
  };
  TICKET_RESOLVED: {
    ticketId: string;
    performedBy: string;
    resolvedAt: Date;
  };
}

class TicketEventEmitter extends EventEmitter {
  emitEvent<K extends keyof TicketEventPayloads>(
    event: K,
    payload: TicketEventPayloads[K]
  ): boolean {
    return this.emit(event, payload);
  }
}

export const ticketEmitter = new TicketEventEmitter();
