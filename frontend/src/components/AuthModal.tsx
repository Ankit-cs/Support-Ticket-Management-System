'use client';

import React, { useState } from 'react';
import { api, User } from '../lib/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'USER' | 'ADMIN'>('USER');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const res = await api.login({ email, password });
        if (!res.success) {
          setError(res.message || 'Login failed');
        } else {
          onAuthSuccess(res.user);
          onClose();
        }
      } else {
        const res = await api.register({ name, email, password, role });
        if (!res.success) {
          setError(res.message || 'Registration failed');
        } else {
          onAuthSuccess(res.user);
          onClose();
        }
      }
    } catch (_err: any) {
      setError('Unable to connect to the backend server. Make sure it is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoRole: 'USER' | 'ADMIN') => {
    if (demoRole === 'ADMIN') {
      setName('System Admin');
      setEmail('admin@support.com');
      setPassword('admin123');
      setRole('ADMIN');
    } else {
      setName('John Doe');
      setEmail('user@client.com');
      setPassword('user123');
      setRole('USER');
    }
    setIsLogin(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#142F26]/40 backdrop-blur-xs p-4">
      <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-3xl max-w-md w-full p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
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
              Support Portal
            </span>
          </div>
          <h2 className="text-2xl font-bold text-[#142F26]">
            {isLogin ? 'Welcome Back' : 'Create an Account'}
          </h2>
          <p className="text-xs text-[#4A635A] mt-1">
            {isLogin
              ? 'Enter your credentials to access tickets and manage resolutions'
              : 'Sign up to raise support tickets or test administrator capabilities'}
          </p>
        </div>

        {error && (
          <div className="mb-4 bg-[#FDEEEB] border border-[#F0492E]/20 text-[#F0492E] text-xs px-3.5 py-2.5 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-[#142F26] mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Smith"
                className="w-full bg-white border border-[#E5DFD3] rounded-xl px-3.5 py-2.5 text-xs text-[#142F26] focus:outline-none focus:border-[#F0492E] transition-all"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#142F26] mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-white border border-[#E5DFD3] rounded-xl px-3.5 py-2.5 text-xs text-[#142F26] focus:outline-none focus:border-[#F0492E] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#142F26] mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-white border border-[#E5DFD3] rounded-xl px-3.5 py-2.5 text-xs text-[#142F26] focus:outline-none focus:border-[#F0492E] transition-all"
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-[#142F26] mb-1.5">Role Assignment</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('USER')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    role === 'USER'
                      ? 'border-[#142F26] bg-[#142F26] text-white'
                      : 'border-[#E5DFD3] bg-white text-[#4A635A]'
                  }`}
                >
                  Standard User
                </button>
                <button
                  type="button"
                  onClick={() => setRole('ADMIN')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    role === 'ADMIN'
                      ? 'border-[#142F26] bg-[#142F26] text-white'
                      : 'border-[#E5DFD3] bg-white text-[#4A635A]'
                  }`}
                >
                  Administrator
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#F0492E] hover:bg-[#D83C23] active:scale-[0.99] text-white text-xs font-semibold py-3 rounded-xl shadow-md shadow-[#F0492E]/20 transition-all cursor-pointer disabled:opacity-50 mt-2"
          >
            {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
            }}
            className="text-xs text-[#4A635A] hover:text-[#142F26] font-medium transition-all cursor-pointer"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already registered? Sign in'}
          </button>
        </div>

        <div className="mt-6 pt-5 border-t border-[#E5DFD3]">
          <span className="block text-[11px] font-semibold text-[#4A635A] mb-2 uppercase tracking-wider text-center">
            Quick Demo Fill:
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fillDemo('USER')}
              className="flex-1 py-1.5 px-2 bg-white hover:bg-[#EAE4D7] border border-[#E5DFD3] rounded-lg text-[11px] font-medium text-[#142F26] transition-all cursor-pointer"
            >
              Fill User
            </button>
            <button
              type="button"
              onClick={() => fillDemo('ADMIN')}
              className="flex-1 py-1.5 px-2 bg-white hover:bg-[#EAE4D7] border border-[#E5DFD3] rounded-lg text-[11px] font-medium text-[#142F26] transition-all cursor-pointer"
            >
              Fill Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
