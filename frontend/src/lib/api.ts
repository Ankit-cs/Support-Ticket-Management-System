const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export interface Ticket {
  _id: string;
  title: string;
  description: string;
  category: 'Technical' | 'Billing' | 'General' | 'Bug' | 'Feature';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  createdBy: User;
  assignedTo?: User;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  ticketId: string;
  author: User;
  content: string;
  createdAt: string;
}

export interface ActivityLog {
  _id: string;
  ticketId: string;
  performedBy: User;
  event: 'TICKET_CREATED' | 'TICKET_UPDATED' | 'STATUS_CHANGED' | 'COMMENT_ADDED' | 'TICKET_RESOLVED';
  details: Record<string, any>;
  createdAt: string;
}

export interface TicketStats {
  totalTickets: number;
  statusBreakdown: Record<string, number>;
  priorityBreakdown: Record<string, number>;
}

export const api = {
  async register(data: { name: string; email: string; password?: string; role?: 'USER' | 'ADMIN' }) {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async login(data: { email: string; password?: string }) {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async logout() {
    const res = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
    return res.json();
  },

  async getMe() {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      credentials: 'include',
    });
    return res.json();
  },

  async getTickets(params?: {
    status?: string;
    priority?: string;
    category?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.priority) query.set('priority', params.priority);
    if (params?.category) query.set('category', params.category);
    if (params?.search) query.set('search', params.search);
    if (params?.page) query.set('page', params.page.toString());
    if (params?.limit) query.set('limit', params.limit.toString());

    const res = await fetch(`${API_BASE_URL}/tickets?${query.toString()}`, {
      credentials: 'include',
    });
    return res.json();
  },

  async getTicketById(id: string) {
    const res = await fetch(`${API_BASE_URL}/tickets/${id}`, {
      credentials: 'include',
    });
    return res.json();
  },

  async createTicket(data: {
    title: string;
    description: string;
    category: string;
    priority: string;
  }) {
    const res = await fetch(`${API_BASE_URL}/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async updateTicket(id: string, data: Partial<Ticket>) {
    const res = await fetch(`${API_BASE_URL}/tickets/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async updateTicketStatus(id: string, status: string) {
    const res = await fetch(`${API_BASE_URL}/tickets/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });
    return res.json();
  },

  async deleteTicket(id: string) {
    const res = await fetch(`${API_BASE_URL}/tickets/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    return res.json();
  },

  async addComment(ticketId: string, content: string) {
    const res = await fetch(`${API_BASE_URL}/tickets/${ticketId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ content }),
    });
    return res.json();
  },

  async getStats() {
    const res = await fetch(`${API_BASE_URL}/tickets/stats`, {
      credentials: 'include',
    });
    return res.json();
  },
};
