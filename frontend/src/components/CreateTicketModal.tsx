'use client';

import React, { useState } from 'react';
import { api, Ticket } from '../lib/api';

interface CreateTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (ticket: Ticket) => void;
}

export default function CreateTicketModal({
  isOpen,
  onClose,
  onCreated,
}: CreateTicketModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'Technical' | 'Billing' | 'General' | 'Bug' | 'Feature'>('General');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Urgent'>('Medium');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.createTicket({
        title,
        category,
        priority,
        description,
      });

      if (!res.success) {
        setError(res.message || 'Failed to create ticket');
      } else {
        onCreated(res.ticket);
        setTitle('');
        setDescription('');
        onClose();
      }
    } catch (_err: any) {
      setError('An unexpected error occurred while communicating with the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#142F26]/40 backdrop-blur-xs p-4">
      <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-3xl max-w-lg w-full p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#4A635A] hover:text-[#142F26] p-1.5 rounded-full hover:bg-[#EAE4D7] transition-all cursor-pointer"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="mb-6">
          <div className="flex items-center space-x-2 mb-2">
            <span className="w-3 h-3 rounded-full bg-[#F0492E]"></span>
            <span className="text-xs uppercase tracking-widest font-bold text-[#4A635A]">
              New Support Request
            </span>
          </div>
          <h2 className="text-2xl font-bold text-[#142F26]">Raise a Ticket</h2>
          <p className="text-xs text-[#4A635A] mt-1">
            Describe your issue or request in detail. Our support team will assist you.
          </p>
        </div>

        {error && (
          <div className="mb-4 bg-[#FDEEEB] border border-[#F0492E]/20 text-[#F0492E] text-xs px-3.5 py-2.5 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#142F26] mb-1.5">Ticket Subject / Title</label>
            <input
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Cannot process credit card payment on checkout"
              className="w-full bg-white border border-[#E5DFD3] rounded-xl px-3.5 py-2.5 text-xs text-[#142F26] focus:outline-none focus:border-[#F0492E] transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#142F26] mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e: any) => setCategory(e.target.value)}
                className="w-full bg-white border border-[#E5DFD3] rounded-xl px-3.5 py-2.5 text-xs text-[#142F26] focus:outline-none focus:border-[#F0492E] transition-all cursor-pointer"
              >
                <option value="General">General Support</option>
                <option value="Technical">Technical Issue</option>
                <option value="Billing">Billing & Invoice</option>
                <option value="Bug">Software Bug</option>
                <option value="Feature">Feature Request</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#142F26] mb-1.5">Urgency / Priority</label>
              <select
                value={priority}
                onChange={(e: any) => setPriority(e.target.value)}
                className="w-full bg-white border border-[#E5DFD3] rounded-xl px-3.5 py-2.5 text-xs text-[#142F26] focus:outline-none focus:border-[#F0492E] transition-all cursor-pointer"
              >
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
                <option value="Urgent">Urgent Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#142F26] mb-1.5">Detailed Description</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide exact steps, error codes, and what happened..."
              className="w-full bg-white border border-[#E5DFD3] rounded-xl px-3.5 py-2.5 text-xs text-[#142F26] focus:outline-none focus:border-[#F0492E] transition-all resize-none"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full text-xs font-medium text-[#4A635A] hover:bg-[#EAE4D7] transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-[#F0492E] hover:bg-[#D83C23] active:scale-95 text-white text-xs font-semibold px-6 py-2.5 rounded-full shadow-md shadow-[#F0492E]/20 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Support Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
