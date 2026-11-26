import Comment, { IComment } from '../models/comment.model';

export const createComment = async (data: {
  ticketId: string;
  author: string;
  content: string;
}): Promise<IComment> => {
  const comment = new Comment(data);
  const saved = await comment.save();
  return await saved.populate('author', 'name email role');
};

export const findCommentsByTicket = async (ticketId: string): Promise<IComment[]> => {
  return await Comment.find({ ticketId })
    .populate('author', 'name email role')
    .sort({ createdAt: 1 });
};

export const countCommentsByTicket = async (ticketId: string): Promise<number> => {
  return await Comment.countDocuments({ ticketId });
};
