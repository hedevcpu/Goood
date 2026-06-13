/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, User, Briefcase, KeyRound, Loader2, ArrowLeft, ShieldCheck, Star } from 'lucide-react';
import { useToast } from './NotificationToast.js';
import { AuthResponse } from '../types.js';

interface AuthPageProps {
  initialMode: 'login' | 'signup';
  onAuthSuccess: (authData: AuthResponse) => void;
  onNavigateHome: () => void;
}

export default function AuthPage({ initialMode, onAuthSuccess, onNavigateHome }: AuthPageProps) {
  const { showToast } = useToast();
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [loading, setLoading] = useState(false);

  // Form Inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');

  // Password Security Meter (for register)
  const [passStrength, setPassStrength] = useState({ score: 0, text: 'Blank', color: 'bg-slate-800' });

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // Compute password strength metrics
  useEffect(() => {
    if (!password) {
      setPassStrength({ score: 0, text: 'Blank', color: 'bg-slate-800' });
      return;
    }

    let score = 0;
    if (password.length >= 8) score += 25;
    if (/[A-Z]/.test(password)) score += 25;
    if (/[0-9]/.test(password)) score += 25;
    if (/[^A-Za-z0-9]/.test(password)) score += 25;

    let text = 'Weak';
    let color = 'bg-rose-500';

    if (score === 50) {
      text = 'Medium';
      color = 'bg-amber-500';
    } else if (score === 75) {
      text = 'Good';
      color = 'bg-indigo-400';
    } else if (score === 100) {
      text = 'Secure';
      color = 'bg-emerald-500';
    }

    setPassStrength({ score, text, color });
  }, [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (mode === 'signup' && !name)) {
      showToast('All primary parameters must be filled.', 'error');
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = mode === 'login' 
        ? { email, password } 
        : { email, password, name, company };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        showToast(mode === 'login' ? 'Authentication success! Welcome back.' : 'Account registered successfully, welcome aboard!', 'success');
        onAuthSuccess(data.data);
      } else {
        showToast(data.error || 'Authentication verification failed.', 'error');
      }
    } catch (err) {
      showToast('Network error verifying credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Instant Sandboxed Tester bypass logic - extreme UX acceleration item
  const handleQuickBypass = async (testUser: 'demo' | 'admin') => {
    setLoading(true);
    try {
      const bypassPayload = {
        email: testUser === 'demo' ? 'demo@example.com' : 'personal7860pjh@gmail.com',
        password: 'password123',
      };

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bypassPayload),
      });

      const data = await res.json();
      if (data.success) {
        showToast(`Signed in successfully as ${testUser.toUpperCase()}!`, 'success');
        onAuthSuccess(data.data);
      } else {
        showToast(data.error || 'Failed status validation during sandbox bypass check.', 'error');
      }
    } catch (err) {
      showToast('Local container server loading...', 'info');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 text-slate-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative selection:bg-indigo-600/30">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(79,70,229,0.06),transparent_65%)]"></div>
      
      <div className="absolute top-10 left-10 hidden xl:block">
        <button
          onClick={onNavigateHome}
          className="flex items-center gap-1.5 text-xs font-mono font-bold tracking-wide text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          BACK_TO_HOME_GATE
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full space-y-6 z-10"
      >
        {/* Header Branding */}
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-white capitalize">
            {mode === 'login' ? 'Welcome back' : 'Create sandbox passport'}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {mode === 'login' ? 'Or ' : 'Already holding subscription? '}
            <button
              onClick={() => {
                setMode(mode === 'login' ? 'signup' : 'login');
                setPassword('');
              }}
              className="font-semibold text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
            >
              {mode === 'login' ? 'sign up for license keys' : 'sign in to pipeline'}
            </button>
          </p>
        </div>

        {/* Card Body */}
        <div className="bg-slate-900/40 p-6 sm:p-8 rounded-3xl border border-slate-900 shadow-2xl backdrop-blur-md relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-2xs font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                    Your Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-650">
                      <User className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all font-medium"
                      placeholder="Jane Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-2xs font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                    Affiliated Company (Optional)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-650">
                      <Briefcase className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all font-medium"
                      placeholder="Stark Industries"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-2xs font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                E-mail address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-650">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all font-mono font-medium"
                  placeholder="demo@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-2xs font-extrabold uppercase tracking-wider text-slate-500">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => showToast('In details, password recovery flow is integrated with auth server SMTP.', 'info')}
                    className="text-2xs font-semibold text-slate-500 hover:text-indigo-400 cursor-pointer"
                  >
                    Forgot Key?
                  </button>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-650">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all font-mono"
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {/* Password strength visual meter */}
              {mode === 'signup' && password.length > 0 && (
                <div className="mt-2.5 space-y-1">
                  <div className="flex items-center justify-between text-2xs text-slate-450 px-0.5 font-bold">
                    <span>Key strength rating</span>
                    <span className="font-mono text-indigo-400">{passStrength.text}</span>
                  </div>
                  <div className="h-1 w-full bg-slate-850 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${passStrength.color} transition-all duration-300`}
                      style={{ width: `${passStrength.score}%` }}
                    ></div>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-tight">
                    Include 8+ letters, an uppercase token, number and symbol.
                  </p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2.5 group flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/15 cursor-pointer disabled:not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin text-white" />
                  Verifying Signatures...
                </>
              ) : (
                <>
                  {mode === 'login' ? 'Unlock Platform Gate' : 'License Client Passport'}
                  <KeyRound className="h-4.5 w-4.5 text-indigo-200 group-hover:rotate-12 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Quick Access sandbox triggers for QA testing */}
          <div className="mt-6 pt-5 border-t border-slate-900 text-center">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-wider bg-indigo-500/10 border border-indigo-500/25 text-indigo-400">
              <Star className="h-3 w-3 animate-pulse" />
              DEMO BYPASS MODULE
            </span>
            <p className="text-[11px] text-slate-500 mt-2 max-w-[280px] mx-auto leading-relaxed">
              Instantly authenticate as seeded mock entries with default license privileges.
            </p>
            <div className="mt-3 flex items-center gap-2.5 justify-center">
              <button
                onClick={() => handleQuickBypass('demo')}
                disabled={loading}
                className="rounded-lg bg-slate-900 border border-slate-850 hover:border-slate-750 px-3 py-1.5 text-2xs font-bold text-slate-350 hover:text-slate-100 transition-colors cursor-pointer"
              >
                Mock User Portal
              </button>
              <button
                onClick={() => handleQuickBypass('admin')}
                disabled={loading}
                className="rounded-lg bg-slate-900 border border-rose-950/20 hover:border-rose-900 text-rose-350 hover:text-rose-100 px-3 py-1.5 text-2xs font-bold transition-colors cursor-pointer"
              >
                Admin Command
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
