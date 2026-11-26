'use client';

import React from 'react';
import { TicketStats } from '../lib/api';

interface StatsCardsProps {
  stats: TicketStats | null;
}

export default function StatsCards({ stats }: StatsCardsProps) {
  if (!stats) return null;

  const total = stats.totalTickets || 0;
  const openCount = stats.statusBreakdown?.['Open'] || 0;
  const inProgressCount = stats.statusBreakdown?.['In Progress'] || 0;
  const resolvedCount = stats.statusBreakdown?.['Resolved'] || 0;
  const closedCount = stats.statusBreakdown?.['Closed'] || 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-[#E5DFD3] shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-[#4A635A] uppercase tracking-wider">Total Volume</span>
          <div className="text-3xl font-extrabold text-[#142F26]">{total}</div>
          <p className="text-[11px] text-[#4A635A]">Across all client categories</p>
        </div>

        <div className="bg-[#FAF8F4] p-5 rounded-3xl border border-[#E5DFD3] shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-[#F0492E] uppercase tracking-wider">Open Tickets</span>
          <div className="text-3xl font-extrabold text-[#F0492E]">{openCount}</div>
          <p className="text-[11px] text-[#4A635A]">Awaiting agent resolution</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-[#E5DFD3] shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">In Progress</span>
          <div className="text-3xl font-extrabold text-amber-700">{inProgressCount}</div>
          <p className="text-[11px] text-[#4A635A]">Actively being investigated</p>
        </div>

        <div className="bg-[#142F26] text-white p-5 rounded-3xl shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">Resolved</span>
          <div className="text-3xl font-extrabold">{resolvedCount}</div>
          <p className="text-[11px] text-white/70">Successfully closed: {closedCount}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-[#E5DFD3] shadow-xs space-y-4">
        <h3 className="text-xs font-bold text-[#142F26] uppercase tracking-wider">
          Priority Distribution Breakdown
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {['Urgent', 'High', 'Medium', 'Low'].map((p) => {
            const count = stats.priorityBreakdown?.[p] || 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <div key={p} className="p-3.5 bg-[#FAF8F4] rounded-2xl border border-[#E5DFD3]">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-[#142F26]">{p}</span>
                  <span className="text-xs font-bold text-[#F0492E]">{pct}%</span>
                </div>
                <div className="w-full bg-[#E5DFD3] h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      p === 'Urgent' ? 'bg-[#F0492E]' : p === 'High' ? 'bg-[#F0492E]/70' : 'bg-[#142F26]'
                    }`}
                    style={{ width: `${pct}%` }}
                  ></div>
                </div>
                <span className="text-[10px] text-[#4A635A] mt-1.5 block">{count} tickets</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
