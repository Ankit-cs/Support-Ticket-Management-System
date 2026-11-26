'use client';

import React from 'react';
import { User } from '../lib/api';

interface NavbarProps {
  user: User | null;
  onOpenAuth: () => void;
  onOpenCreate: () => void;
  onLogout: () => void;
  view: 'tickets' | 'analytics';
  onChangeView: (view: 'tickets' | 'analytics') => void;
}

export default function Navbar({
  user,
  onOpenAuth,
  onOpenCreate,
  onLogout,
  view,
  onChangeView,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5DFD3] bg-[#F5F2EB]/90 backdrop-blur-md px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2.5 cursor-pointer">
            <span className="w-4 h-4 rounded-full bg-[#F0492E] inline-block shadow-sm"></span>
            <span className="text-xl font-bold tracking-tight text-[#142F26]">
              TOVRA<span className="font-normal text-xs ml-2 uppercase tracking-widest text-[#4A635A]">Helpdesk</span>
            </span>
          </div>

          {user && (
            <nav className="hidden md:flex items-center space-x-1 bg-[#EAE4D7] p-1 rounded-full border border-[#DFD8C9]">
              <button
                onClick={() => onChangeView('tickets')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                  view === 'tickets'
                    ? 'bg-[#142F26] text-white shadow-sm'
                    : 'text-[#4A635A] hover:text-[#142F26]'
                }`}
              >
                {user.role === 'ADMIN' ? 'All Tickets' : 'My Tickets'}
              </button>
              {user.role === 'ADMIN' && (
                <button
                  onClick={() => onChangeView('analytics')}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                    view === 'analytics'
                      ? 'bg-[#142F26] text-white shadow-sm'
                      : 'text-[#4A635A] hover:text-[#142F26]'
                  }`}
                >
                  Analytics & Stats
                </button>
              )}
            </nav>
          )}
        </div>

        <div className="flex items-center space-x-3">
          {user ? (
            <>
              <div className="hidden sm:flex items-center space-x-2 bg-white px-3 py-1.5 rounded-full border border-[#E5DFD3] shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="text-xs font-semibold text-[#142F26]">{user.name}</span>
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider ${
                    user.role === 'ADMIN'
                      ? 'bg-[#142F26] text-[#F5F2EB]'
                      : 'bg-[#EAE4D7] text-[#142F26]'
                  }`}
                >
                  {user.role}
                </span>
              </div>

              <button
                onClick={onOpenCreate}
                className="bg-[#F0492E] hover:bg-[#D83C23] active:scale-95 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-md shadow-[#F0492E]/20 transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 stroke-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                <span>Raise Ticket</span>
              </button>

              <button
                onClick={onLogout}
                className="text-[#4A635A] hover:text-[#142F26] hover:bg-[#EAE4D7] text-xs font-medium px-3 py-2 rounded-full border border-[#DFD8C9] transition-all cursor-pointer"
              >
                Logout
              </button>
            </>
          ) : (
            <button
              onClick={onOpenAuth}
              className="bg-[#F0492E] hover:bg-[#D83C23] text-white text-xs font-semibold px-5 py-2 rounded-full shadow-md shadow-[#F0492E]/20 transition-all cursor-pointer"
            >
              Sign In / Register
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
