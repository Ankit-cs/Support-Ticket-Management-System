'use client';

import React, { useEffect, useState } from 'react';
import { ActivityLog, api, Comment, Ticket, User } from '../lib/api';

interface TicketDetailModalProps {
  ticketId: string | null;
  currentUser: User | null;
  onClose: () => void;
  onTicketUpdated: (ticket: Ticket) => void;
  onTicketDeleted: (ticketId: string) => void;
}

export default function TicketDetailModal({
  ticketId,
  currentUser,
  onClose,
  onTicketUpdated,
  onTicketDeleted,
}: TicketDetailModalProps) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState<string>('General');
  const [editPriority, setEditPriority] = useState<string>('Medium');
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    if (!ticketId) return;

    const fetchDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.getTicketById(ticketId);
        if (res.success) {
          setTicket(res.ticket);
          setComments(res.comments || []);
          setActivities(res.activities || []);
          setEditTitle(res.ticket.title);
          setEditDescription(res.ticket.description);
          setEditCategory(res.ticket.category);
          setEditPriority(res.ticket.priority);
        } else {
          setError(res.message || 'Failed to load ticket details');
        }
      } catch (_err: any) {
        setError('Error fetching ticket data from server');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [ticketId]);

  if (!ticketId) return null;

  const handleStatusChange = async (newStatus: string) => {
    if (!ticket) return;
    setStatusUpdating(true);
    try {
      const res = await api.updateTicketStatus(ticket._id, newStatus);
      if (res.success) {
        setTicket(res.ticket);
        onTicketUpdated(res.ticket);
        const refreshed = await api.getTicketById(ticket._id);
        if (refreshed.success) {
          setActivities(refreshed.activities || []);
        }
      }
    } catch (_err) {
      // ignore
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticket) return;
    setSavingEdit(true);

    try {
      const res = await api.updateTicket(ticket._id, {
        title: editTitle,
        description: editDescription,
        category: editCategory as any,
        priority: editPriority as any,
      });

      if (res.success) {
        setTicket(res.ticket);
        onTicketUpdated(res.ticket);
        setIsEditing(false);
        const refreshed = await api.getTicketById(ticket._id);
        if (refreshed.success) {
          setActivities(refreshed.activities || []);
        }
      } else {
        alert(res.message || 'Failed to update ticket');
      }
    } catch (_err) {
      alert('Error updating ticket');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !ticket) return;

    setSubmittingComment(true);
    try {
      const res = await api.addComment(ticket._id, newComment);
      if (res.success) {
        setComments((prev) => [...prev, res.comment]);
        setNewComment('');
        const refreshed = await api.getTicketById(ticket._id);
        if (refreshed.success) {
          setActivities(refreshed.activities || []);
        }
      }
    } catch (_err) {
      // ignore
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDelete = async () => {
    if (!ticket) return;
    if (!confirm('Are you sure you want to delete this ticket?')) return;

    try {
      const res = await api.deleteTicket(ticket._id);
      if (res.success) {
        onTicketDeleted(ticket._id);
        onClose();
      }
    } catch (_err) {
      // ignore
    }
  };

  const isAdmin = currentUser?.role === 'ADMIN';
  const isCreator = currentUser?._id === ticket?.createdBy?._id;
  const canEdit = isAdmin || (isCreator && ticket?.status !== 'Resolved' && ticket?.status !== 'Closed');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#142F26]/40 backdrop-blur-xs p-4">
      <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-8 py-5 border-b border-[#E5DFD3] flex items-center justify-between bg-white">
          <div className="flex items-center space-x-3">
            <span className="w-3 h-3 rounded-full bg-[#F0492E]"></span>
            <span className="text-xs font-mono font-bold text-[#4A635A] uppercase tracking-wider">
              Ticket #{ticketId.slice(-6)}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            {canEdit && !isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="text-xs text-[#142F26] hover:bg-[#EAE4D7] border border-[#E5DFD3] px-3 py-1.5 rounded-full transition-all cursor-pointer font-medium"
              >
                Edit Details
              </button>
            )}
            {(isAdmin || isCreator) && (
              <button
                onClick={handleDelete}
                className="text-xs text-[#F0492E] hover:bg-[#FDEEEB] px-3 py-1.5 rounded-full transition-all cursor-pointer font-medium"
              >
                Delete Ticket
              </button>
            )}
            <button
              onClick={onClose}
              className="text-[#4A635A] hover:text-[#142F26] p-1.5 rounded-full hover:bg-[#EAE4D7] transition-all cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-8 overflow-y-auto space-y-6 flex-1">
          {loading ? (
            <div className="py-12 text-center text-xs text-[#4A635A]">Loading ticket history and details...</div>
          ) : error || !ticket ? (
            <div className="p-4 bg-[#FDEEEB] text-[#F0492E] rounded-xl text-xs">{error || 'Ticket not found'}</div>
          ) : isEditing ? (
            <form onSubmit={handleSaveEdit} className="space-y-4 bg-white p-6 rounded-2xl border border-[#E5DFD3]">
              <h3 className="text-sm font-bold text-[#142F26] uppercase tracking-wider mb-2">Edit Ticket Information</h3>
              <div>
                <label className="block text-xs font-semibold text-[#142F26] mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-3.5 py-2 text-xs text-[#142F26] focus:outline-none focus:border-[#F0492E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#142F26] mb-1">Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-3 py-2 text-xs text-[#142F26] focus:outline-none focus:border-[#F0492E]"
                  >
                    <option value="General">General Support</option>
                    <option value="Technical">Technical Issue</option>
                    <option value="Billing">Billing & Invoice</option>
                    <option value="Bug">Software Bug</option>
                    <option value="Feature">Feature Request</option>
                  </select>
                </div>

                {isAdmin && (
                  <div>
                    <label className="block text-xs font-semibold text-[#142F26] mb-1">Priority (Admin)</label>
                    <select
                      value={editPriority}
                      onChange={(e) => setEditPriority(e.target.value)}
                      className="w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-3 py-2 text-xs text-[#142F26] focus:outline-none focus:border-[#F0492E]"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#142F26] mb-1">Description</label>
                <textarea
                  rows={4}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-3.5 py-2 text-xs text-[#142F26] focus:outline-none focus:border-[#F0492E] resize-none"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-full text-xs font-medium text-[#4A635A] hover:bg-[#EAE4D7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="bg-[#F0492E] hover:bg-[#D83C23] text-white text-xs font-semibold px-5 py-2 rounded-full transition-all cursor-pointer"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#E5DFD3]">
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAE4D7] text-[#142F26] uppercase">
                      {ticket.category}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        ticket.priority === 'Urgent'
                          ? 'bg-[#F0492E] text-white'
                          : ticket.priority === 'High'
                          ? 'bg-[#FDEEEB] text-[#F0492E]'
                          : 'bg-[#EAE4D7] text-[#142F26]'
                      }`}
                    >
                      {ticket.priority} Priority
                    </span>
                  </div>
                  <h1 className="text-xl font-bold text-[#142F26] leading-snug">{ticket.title}</h1>
                  <p className="text-xs text-[#4A635A]">
                    Submitted by <strong className="text-[#142F26]">{ticket.createdBy?.name || 'User'}</strong> on{' '}
                    {new Date(ticket.createdAt).toLocaleDateString(undefined, {
                      dateStyle: 'medium',
                    })}
                  </p>
                </div>

                <div className="bg-white border border-[#E5DFD3] rounded-2xl p-3 shadow-xs">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#4A635A] mb-1.5">
                    Ticket Status
                  </span>
                  {isAdmin ? (
                    <select
                      value={ticket.status}
                      disabled={statusUpdating}
                      onChange={(e) => handleStatusChange(e.target.value)}
                      className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-3 py-1.5 text-xs font-semibold text-[#142F26] cursor-pointer focus:outline-none focus:border-[#F0492E]"
                    >
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                  ) : (
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                        ticket.status === 'Resolved'
                          ? 'bg-[#142F26] text-white'
                          : ticket.status === 'In Progress'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#EAE4D7] text-[#142F26]'
                      }`}
                    >
                      {ticket.status}
                    </span>
                  )}
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-[#E5DFD3] space-y-2 shadow-xs">
                <span className="text-[11px] font-bold text-[#4A635A] uppercase tracking-wider">Description</span>
                <p className="text-xs text-[#142F26] leading-relaxed whitespace-pre-wrap">{ticket.description}</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#142F26]"></span>
                  <h3 className="text-xs font-bold text-[#142F26] uppercase tracking-wider">
                    Activity & Audit Trail
                  </h3>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-[#E5DFD3] space-y-3 shadow-xs max-h-48 overflow-y-auto">
                  {activities.length === 0 ? (
                    <div className="text-xs text-[#4A635A] italic">No activity recorded yet.</div>
                  ) : (
                    activities.map((act) => (
                      <div key={act._id} className="flex items-start space-x-3 text-xs border-l-2 border-[#E5DFD3] pl-3 py-0.5">
                        <div className="flex-1">
                          <p className="text-[#142F26]">
                            <span className="font-semibold">{act.performedBy?.name || 'System'}</span>{' '}
                            <span className="text-[#4A635A]">
                              {act.event === 'TICKET_CREATED' && 'created this ticket'}
                              {act.event === 'STATUS_CHANGED' &&
                                `changed status from "${act.details?.oldStatus}" to "${act.details?.newStatus}"`}
                              {act.event === 'COMMENT_ADDED' && 'posted a new comment'}
                              {act.event === 'TICKET_UPDATED' && 'updated ticket details'}
                              {act.event === 'TICKET_RESOLVED' && 'marked this ticket as Resolved!'}
                            </span>
                          </p>
                          <span className="text-[10px] text-[#4A635A]">
                            {new Date(act.createdAt).toLocaleString(undefined, {
                              dateStyle: 'short',
                              timeStyle: 'short',
                            })}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#142F26] uppercase tracking-wider">
                    Discussion & Comments ({comments.length})
                  </h3>
                </div>

                <div className="space-y-2.5">
                  {comments.length === 0 ? (
                    <div className="bg-white p-4 rounded-xl border border-[#E5DFD3] text-xs text-[#4A635A] italic text-center">
                      No comments yet. Start the conversation below.
                    </div>
                  ) : (
                    comments.map((c) => (
                      <div key={c._id} className="bg-white p-4 rounded-2xl border border-[#E5DFD3] shadow-xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-xs text-[#142F26]">{c.author?.name || 'User'}</span>
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full uppercase ${
                                c.author?.role === 'ADMIN'
                                  ? 'bg-[#142F26] text-white'
                                  : 'bg-[#EAE4D7] text-[#142F26]'
                              }`}
                            >
                              {c.author?.role}
                            </span>
                          </div>
                          <span className="text-[10px] text-[#4A635A]">
                            {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-xs text-[#142F26] whitespace-pre-wrap">{c.content}</p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleAddComment} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    required
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a reply or comment..."
                    className="flex-1 bg-white border border-[#E5DFD3] rounded-full px-4 py-2.5 text-xs text-[#142F26] focus:outline-none focus:border-[#F0492E] transition-all"
                  />
                  <button
                    type="submit"
                    disabled={submittingComment}
                    className="bg-[#F0492E] hover:bg-[#D83C23] active:scale-95 text-white text-xs font-semibold px-5 py-2.5 rounded-full shadow-md shadow-[#F0492E]/20 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {submittingComment ? 'Posting...' : 'Reply'}
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
