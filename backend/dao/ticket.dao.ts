import Ticket, {
  ITicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from '../models/ticket.model';

export interface TicketFilterOptions {
  status?: string;
  priority?: string;
  category?: string;
  search?: string;
  createdBy?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const createTicket = async (data: {
  title: string;
  description: string;
  category?: TicketCategory;
  priority?: TicketPriority;
  createdBy: string;
}): Promise<ITicket> => {
  const ticket = new Ticket(data);
  return await ticket.save();
};

export const findTicketById = async (id: string): Promise<ITicket | null> => {
  return await Ticket.findById(id)
    .populate('createdBy', 'name email role')
    .populate('assignedTo', 'name email role');
};

export const findTickets = async (
  options: TicketFilterOptions
): Promise<{ tickets: ITicket[]; total: number; page: number; totalPages: number }> => {
  const {
    status,
    priority,
    category,
    search,
    createdBy,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = options;

  const query: Record<string, any> = {};

  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (category) query.category = category;
  if (createdBy) query.createdBy = createdBy;

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Math.max(1, page) - 1) * limit;
  const sort: Record<string, 1 | -1> = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const [tickets, total] = await Promise.all([
    Ticket.find(query)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Ticket.countDocuments(query),
  ]);

  return {
    tickets,
    total,
    page: Math.max(1, page),
    totalPages: Math.ceil(total / limit) || 1,
  };
};

export const updateTicketById = async (
  id: string,
  updateData: Partial<ITicket>
): Promise<ITicket | null> => {
  return await Ticket.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  })
    .populate('createdBy', 'name email role')
    .populate('assignedTo', 'name email role');
};

export const deleteTicketById = async (id: string): Promise<ITicket | null> => {
  return await Ticket.findByIdAndDelete(id);
};

export const getTicketStatistics = async () => {
  const [statusStats, priorityStats, totalTickets] = await Promise.all([
    Ticket.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),
    Ticket.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]),
    Ticket.countDocuments(),
  ]);

  return {
    totalTickets,
    statusBreakdown: statusStats.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {} as Record<string, number>),
    priorityBreakdown: priorityStats.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {} as Record<string, number>),
  };
};
