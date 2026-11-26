'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import AuthModal from '../components/AuthModal';
import CreateTicketModal from '../components/CreateTicketModal';
import TicketDetailModal from '../components/TicketDetailModal';
import StatsCards from '../components/StatsCards';
import { api, Ticket, TicketStats, User } from '../lib/api';

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [stats, setStats] = useState<TicketStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [view, setView] = useState<'tickets' | 'analytics'>('tickets');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTickets, setTotalTickets] = useState(0);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await api.getMe();
        if (res.success && res.user) {
          setUser(res.user);
        }
      } catch (_err) {
        // Not authenticated yet
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  useEffect(() => {
    if (!user) {
      setTickets([]);
      return;
    }

    const fetchTickets = async () => {
      try {
        const res = await api.getTickets({
          status: statusFilter,
          priority: priorityFilter,
          category: categoryFilter,
          search: searchQuery,
          page: currentPage,
          limit: 9,
        });
        if (res.success) {
          setTickets(res.tickets || []);
          setTotalPages(res.totalPages || 1);
          setTotalTickets(res.total || 0);
        }
      } catch (_err) {
        // ignore
      }
    };

    fetchTickets();
  }, [user, statusFilter, priorityFilter, categoryFilter, searchQuery, currentPage]);

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      api.getStats().then((res) => {
        if (res.success) setStats(res.stats);
      });
    }
  }, [user, tickets]);

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setTickets([]);
  };

  const handleTicketCreated = (newTicket: Ticket) => {
    setTickets((prev) => [newTicket, ...prev]);
    setTotalTickets((prev) => prev + 1);
  };

  const handleTicketUpdated = (updatedTicket: Ticket) => {
    setTickets((prev) =>
      prev.map((t) => (t._id === updatedTicket._id ? updatedTicket : t))
    );
  };

  const handleTicketDeleted = (deletedId: string) => {
    setTickets((prev) => prev.filter((t) => t._id !== deletedId));
    setTotalTickets((prev) => Math.max(0, prev - 1));
  };

  return (
    <div className="min-h-screen bg-[#F5F2EB] flex flex-col">
      <Navbar
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenCreate={() => {
          if (!user) {
            setIsAuthOpen(true);
          } else {
            setIsCreateOpen(true);
          }
        }}
        onLogout={handleLogout}
        view={view}
        onChangeView={setView}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        {!user ? (
          <div className="py-16 text-center max-w-2xl mx-auto space-y-6">
            <div className="inline-flex items-center space-x-2 bg-white px-4 py-1.5 rounded-full border border-[#E5DFD3] shadow-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F0492E]"></span>
              <span className="text-xs font-semibold text-[#142F26]">Support Ticket Management System</span>
            </div>

            <h1 className="text-5xl font-black text-[#142F26] tracking-tight leading-tight">
              Carry less. <br />
              <span className="text-[#F0492E]">Resolve faster.</span>
            </h1>

            <p className="text-sm text-[#4A635A] max-w-md mx-auto leading-relaxed">
              Full-featured support ticket management with role-based access control, event-driven workflows, persistent audit logging, and realtime communication.
            </p>

            <div className="pt-4 flex items-center justify-center space-x-3">
              <button
                onClick={() => setIsAuthOpen(true)}
                className="bg-[#F0492E] hover:bg-[#D83C23] active:scale-95 text-white font-semibold text-sm px-7 py-3.5 rounded-full shadow-lg shadow-[#F0492E]/25 transition-all cursor-pointer"
              >
                Sign In to Portal
              </button>
            </div>
          </div>
        ) : view === 'analytics' && user.role === 'ADMIN' ? (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-[#142F26]">Support Analytics & Metrics</h2>
                <p className="text-xs text-[#4A635A]">Real-time status breakdown and priority overview</p>
              </div>
            </div>
            <StatsCards stats={stats} />
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="bg-white p-4 rounded-3xl border border-[#E5DFD3] shadow-xs flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search tickets by title or description..."
                  className="w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-full pl-9 pr-4 py-2 text-xs text-[#142F26] focus:outline-none focus:border-[#F0492E] transition-all"
                />
                <svg
                  className="w-4 h-4 text-[#4A635A] absolute left-3 top-2.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0">
                {['', 'Open', 'In Progress', 'Resolved', 'Closed'].map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setStatusFilter(s);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                      statusFilter === s
                        ? 'bg-[#142F26] text-white'
                        : 'bg-[#FAF8F4] text-[#4A635A] hover:bg-[#EAE4D7]'
                    }`}
                  >
                    {s === '' ? 'All Status' : s}
                  </button>
                ))}
              </div>

              <div className="flex items-center space-x-2">
                <select
                  value={priorityFilter}
                  onChange={(e) => {
                    setPriorityFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-full px-3 py-1.5 text-xs font-medium text-[#142F26] cursor-pointer focus:outline-none focus:border-[#F0492E]"
                >
                  <option value="">All Priorities</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>

                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-full px-3 py-1.5 text-xs font-medium text-[#142F26] cursor-pointer focus:outline-none focus:border-[#F0492E]"
                >
                  <option value="">All Categories</option>
                  <option value="Technical">Technical</option>
                  <option value="Billing">Billing</option>
                  <option value="General">General</option>
                  <option value="Bug">Bug</option>
                  <option value="Feature">Feature</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[#4A635A] px-1">
              <span>Showing <strong>{tickets.length}</strong> of <strong>{totalTickets}</strong> total tickets</span>
              {(statusFilter || priorityFilter || categoryFilter || searchQuery) && (
                <button
                  onClick={() => {
                    setStatusFilter('');
                    setPriorityFilter('');
                    setCategoryFilter('');
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
                  className="text-[#F0492E] hover:underline font-semibold cursor-pointer"
                >
                  Clear all filters
                </button>
              )}
            </div>

            {tickets.length === 0 ? (
              <div className="bg-white rounded-3xl p-16 text-center border border-[#E5DFD3] shadow-xs space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#FAF8F4] border border-[#E5DFD3] flex items-center justify-center mx-auto text-[#4A635A]">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-base font-bold text-[#142F26]">No tickets match your filters</h3>
                <p className="text-xs text-[#4A635A] max-w-sm mx-auto">
                  Try clearing your search query, or raise a new ticket using the button above.
                </p>
                <button
                  onClick={() => setIsCreateOpen(true)}
                  className="bg-[#F0492E] text-white text-xs font-semibold px-5 py-2.5 rounded-full shadow-md shadow-[#F0492E]/20 transition-all cursor-pointer"
                >
                  Raise New Ticket
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tickets.map((t) => (
                  <div
                    key={t._id}
                    onClick={() => setSelectedTicketId(t._id)}
                    className="bg-white hover:bg-[#FAF8F4] p-5 rounded-3xl border border-[#E5DFD3] hover:border-[#142F26]/30 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FAF8F4] border border-[#E5DFD3] text-[#142F26] uppercase">
                          {t.category}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            t.priority === 'Urgent'
                              ? 'bg-[#F0492E] text-white'
                              : t.priority === 'High'
                              ? 'bg-[#FDEEEB] text-[#F0492E]'
                              : 'bg-[#FAF8F4] text-[#4A635A]'
                          }`}
                        >
                          {t.priority}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-[#142F26] group-hover:text-[#F0492E] transition-colors line-clamp-2">
                        {t.title}
                      </h3>

                      <p className="text-xs text-[#4A635A] line-clamp-2 leading-relaxed">
                        {t.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E5DFD3] flex items-center justify-between text-[11px] text-[#4A635A]">
                      <span
                        className={`font-semibold px-2 py-0.5 rounded-full ${
                          t.status === 'Resolved'
                            ? 'bg-[#142F26] text-white'
                            : t.status === 'In Progress'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-[#FAF8F4] text-[#142F26]'
                        }`}
                      >
                        {t.status}
                      </span>
                      <span>
                        {new Date(t.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center space-x-3 pt-4">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-4 py-2 rounded-full border border-[#E5DFD3] bg-white text-xs font-semibold text-[#142F26] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#FAF8F4] transition-all cursor-pointer"
                >
                  Previous
                </button>
                <span className="text-xs text-[#4A635A] font-medium">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-4 py-2 rounded-full border border-[#E5DFD3] bg-white text-xs font-semibold text-[#142F26] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#FAF8F4] transition-all cursor-pointer"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(loggedInUser) => setUser(loggedInUser)}
      />

      <CreateTicketModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={handleTicketCreated}
      />

      <TicketDetailModal
        ticketId={selectedTicketId}
        currentUser={user}
        onClose={() => setSelectedTicketId(null)}
        onTicketUpdated={handleTicketUpdated}
        onTicketDeleted={handleTicketDeleted}
      />
    </div>
  );
}
