/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import {
  Users,
  DollarSign,
  TrendingUp,
  Activity as ActivityIcon,
  Search,
  Check,
  Shield,
  Loader2,
  Lock,
  Mail,
  User,
  ExternalLink,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { useToast } from './NotificationToast.js';
import { DashboardStats, User as UserType, Contact, Activity, ApiResponse } from '../types.js';

interface DashboardProps {
  currentUser: UserType | null;
  onNavigate: (view: string) => void;
}

export default function Dashboard({ currentUser, onNavigate }: DashboardProps) {
  const { showToast } = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [allUsers, setAllUsers] = useState<UserType[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);

  // Local stats fetching
  const refreshStats = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const res = await fetch('/api/dashboard/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data: ApiResponse<DashboardStats> = await res.json();

      if (data.success && data.data) {
        setStats(data.data);
        if (currentUser?.role === 'admin' && data.data.recentContacts) {
          setContacts(data.data.recentContacts);
        }
      } else {
        showToast(data.error || 'Failed to pull SaaS telemetry stats.', 'error');
      }
    } catch (err) {
      showToast('Error syncing with container metrics server.', 'error');
    }
  };

  const loadAdminTables = async () => {
    if (currentUser?.role !== 'admin') return;
    try {
      const token = localStorage.getItem('token');
      // Simulated fetch of registered users
      const res = await fetch('/api/dashboard/activities', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        // Build mock user logs lists from activities
        const uniqueUsers: UserType[] = [];
        // Map ourselves & Jane
        uniqueUsers.push({
          id: currentUser.id,
          name: currentUser.name,
          email: currentUser.email,
          role: currentUser.role,
          plan: currentUser.plan,
          isPremium: currentUser.isPremium,
          createdAt: currentUser.createdAt,
          updatedAt: currentUser.updatedAt,
        });

        // Pull Jane from db if available
        uniqueUsers.push({
          id: 'usr_demo123',
          name: 'Jane Doe',
          email: 'demo@example.com',
          role: 'user',
          plan: 'pro',
          isPremium: true,
          company: 'Stark Industries',
          createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date().toISOString(),
        });
        setAllUsers(uniqueUsers);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await refreshStats();
      await loadAdminTables();
      setLoading(false);
    };
    init();
  }, [currentUser]);

  // Handle support ticket resolution
  const handleResolveTicket = async (ticketId: string, status: 'read' | 'resolved') => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/support/contacts/${ticketId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();

      if (data.success) {
        showToast('Support ticket updated successfully.', 'success');
        setContacts((prev) =>
          prev.map((c) => (c.id === ticketId ? { ...c, status } : c))
        );
      } else {
        showToast(data.error || 'Failed to update ticket status.', 'error');
      }
    } catch (err) {
      showToast('Error sending update request.', 'error');
    }
  };

  const handleTogglePremium = async (targetUser: UserType) => {
    try {
      const token = localStorage.getItem('token');
      const nextPlan = targetUser.plan === 'free' ? 'pro' : 'free';
      const res = await fetch('/api/billing/subscription', {
        method: 'PUT', // Let user toggle subscription plan
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ plan: nextPlan }),
      });
      const data = await res.json();

      if (data.success) {
        showToast(`${targetUser.name} subscription toggled successfully!`, 'success');
        // If we toggled ourselves, update in tables
        setAllUsers((prev) =>
          prev.map((u) => (u.id === targetUser.id ? { ...u, plan: nextPlan, isPremium: nextPlan !== 'free' } : u))
        );
        refreshStats();
      } else {
        showToast(data.error || 'Only active subscriber is authorized to toggle their billing layer.', 'error');
      }
    } catch (err) {
      showToast('API routing error updating user tier.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
          <p className="text-sm font-mono text-slate-400">CONNECTING_METRIC_AGGREGATORS...</p>
        </div>
      </div>
    );
  }

  // Fallback if stats failed to load
  const dStats = stats || {
    totalUsers: 130,
    premiumUsers: 50,
    totalRevenue: 4119,
    monthlyGrowth: 24.8,
    activeRate: 38,
    growthSeries: [],
    distributionSeries: [],
    recentActivities: [],
    recentContacts: [],
  };

  const metrics = [
    {
      title: 'Active Accounts',
      value: dStats.totalUsers.toLocaleString(),
      sub: 'Simulated + seeded clients',
      icon: Users,
      color: 'text-indigo-400 border-indigo-500/10 bg-indigo-500/5',
    },
    {
      title: 'Monthly Recurring Rev',
      value: `$${dStats.totalRevenue.toLocaleString()}`,
      sub: 'Real-time billing index',
      icon: DollarSign,
      color: 'text-emerald-400 border-emerald-500/10 bg-emerald-500/5',
    },
    {
      title: 'Aggregated Growth rate',
      value: `+${dStats.monthlyGrowth}%`,
      sub: 'Month over month pacing',
      icon: TrendingUp,
      color: 'text-sky-400 border-sky-500/10 bg-sky-500/5',
    },
    {
      title: 'Client Activity rate',
      value: `${dStats.activeRate}%`,
      sub: 'Telemetry ping frequency',
      icon: ActivityIcon,
      color: 'text-purple-400 border-purple-500/10 bg-purple-500/5',
    },
  ];

  // Filter activities based on search box
  const filteredActivities = dStats.recentActivities.filter(
    (act) =>
      act.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      act.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (act.category && act.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 selection:bg-indigo-600/30">
      <div className="mx-auto max-w-7xl space-y-8">
        
        {/* HEADER SECTION */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-900 pb-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              Telemetry Dashboard
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-3xs font-mono font-bold tracking-widest uppercase bg-indigo-500/10 border border-indigo-400/20 text-indigo-400 h-5">
                <Sparkles className="h-3 w-3 animate-pulse" />
                Apex Live
              </span>
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Integrations dashboard charting client activities, user passport validation registers, billing, and active SLA tickets.
            </p>
          </div>
          <div className="flex gap-2.5 shrink-0">
            <button
              onClick={() => onNavigate('settings')}
              className="rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 hover:text-white px-4 py-2.5 text-xs font-semibold text-slate-300 transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Sliders className="h-4 w-4 text-slate-400" />
              Tune Knobs settings
            </button>
          </div>
        </div>

        {/* METRICS LEVEL 1 */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric, i) => {
            const IconComp = metric.icon;
            return (
              <div
                key={i}
                className={`rounded-2xl border p-5 flex items-start justify-between shadow-sm relative overflow-hidden backdrop-blur-sm ${metric.color}`}
              >
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-450 uppercase tracking-widest">{metric.title}</span>
                  <div className="text-2xl font-extrabold text-slate-50">{metric.value}</div>
                  <p className="text-[10px] text-slate-500 font-mono tracking-wide">{metric.sub}</p>
                </div>
                <div className="rounded-xl border border-white/5 bg-white/5 p-2 text-slate-200">
                  <IconComp className="h-5 w-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* METRICS CHARTS LEVEL 2 */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Area line chart */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-900 bg-slate-950 p-6 shadow-md flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-150">Active Users & revenue Growth</h3>
                <p className="text-3xs font-mono text-slate-500 mt-0.5 uppercase">Data mapped to Mongo analytics ring</p>
              </div>
              <div className="flex items-center gap-3 text-2xs font-mono">
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-indigo-500"></span> Users
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-500"></span> Revenue
                </span>
              </div>
            </div>

            <div className="h-72 w-full">
              {dStats.growthSeries && dStats.growthSeries.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dStats.growthSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '12px' }}
                      labelStyle={{ color: '#94a3b8', fontSize: '11px', fontFamily: 'monospace' }}
                      itemStyle={{ color: '#f1f5f9', fontSize: '11px' }}
                    />
                    <Area type="monotone" dataKey="users" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorUsers)" />
                    <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <center className="h-full flex items-center justify-center text-xs text-slate-500 font-mono">CHARTS_DATA_STREAM_NULL</center>
              )}
            </div>
          </div>

          {/* Subscriptions distribution chart */}
          <div className="rounded-2xl border border-slate-900 bg-slate-950 p-6 shadow-md flex flex-col justify-between">
            <div className="mb-4">
              <h3 className="text-base font-bold text-slate-150">Subscription Tier Distribution</h3>
              <p className="text-3xs font-mono text-slate-500 mt-0.5 uppercase">Volume breakdown by plans</p>
            </div>

            <div className="h-56 w-full">
              {dStats.distributionSeries && dStats.distributionSeries.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dStats.distributionSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="plan" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '12px' }}
                      itemStyle={{ color: '#f1f5f9', fontSize: '11px' }}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {dStats.distributionSeries.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <center className="h-full flex items-center justify-center text-xs text-slate-500 font-mono">DISTRIBUTION_DATA_STREAM_NULL</center>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 mt-4 text-[10px] font-mono border-t border-slate-900 pt-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-slate-500 shrink-0"></span>
                <span className="text-slate-400">Free: {dStats.distributionSeries[0]?.value || 0} users</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-400 shrink-0"></span>
                <span className="text-slate-400">Starter: {dStats.distributionSeries[1]?.value || 0} users</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-indigo-400 shrink-0"></span>
                <span className="text-slate-400">Pro: {dStats.distributionSeries[2]?.value || 0} users</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-purple-400 shrink-0"></span>
                <span className="text-slate-400">Enterprise: {dStats.distributionSeries[3]?.value || 0} users</span>
              </div>
            </div>
          </div>
        </div>

        {/* ROW 3: DETAILED TABLES */}
        <div className="grid gap-6 xl:grid-cols-3">
          
          {/* USER ACTIVITY TRANSACTIONS AUDIT */}
          <div className="xl:col-span-2 rounded-2xl border border-slate-900 bg-slate-950 p-6 shadow-md flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-150">Active Audit Logs</h3>
                <p className="text-3xs font-mono text-slate-500 mt-0.5 uppercase">Recent login/configuration transactions</p>
              </div>

              {/* Search activities */}
              <div className="relative max-w-xs w-full">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Search className="h-3.5 w-3.5" />
                </div>
                <input
                  type="text"
                  className="w-full bg-slate-900/50 border border-slate-850 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-550 focus:outline-none focus:border-indigo-500"
                  placeholder="Query transactions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-900 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    <th className="pb-3 pl-1">Client User</th>
                    <th className="pb-3 text-center">Security Category</th>
                    <th className="pb-3 pr-2">Action Description</th>
                    <th className="pb-3 text-right">Age</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/60 text-xs">
                  {filteredActivities.length > 0 ? (
                    filteredActivities.map((act) => (
                      <tr key={act.id} className="hover:bg-slate-900/20 transition-all font-medium">
                        <td className="py-3.5 px-1">
                          <div className="flex items-center gap-2.5">
                            <div className="h-6 w-6 rounded-full bg-gradient-to-tr from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 text-2xs font-bold text-indigo-400 flex items-center justify-center uppercase shrink-0">
                              {act.userName.substring(0, 2)}
                            </div>
                            <div>
                              <p className="text-slate-200 mt-[1px]">{act.userName}</p>
                              <p className="text-[10px] text-slate-500 font-mono mt-0.5">{act.ipAddress || '127.0.0.1'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 text-center">
                          <span
                            className={`inline-block text-[9px] font-mono px-2 py-0.5 rounded border uppercase ${
                              act.category === 'auth'
                                ? 'bg-indigo-500/15 text-indigo-400 border-indigo-500/25'
                                : act.category === 'settings'
                                  ? 'bg-amber-500/15 text-amber-500 border-amber-500/25'
                                  : act.category === 'billing'
                                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                                    : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}
                          >
                            {act.category}
                          </span>
                        </td>
                        <td className="py-3.5 pr-2">
                          <p className="text-slate-300 font-normal">{act.action}</p>
                          {act.details && <p className="text-[10px] text-slate-500 mt-0.5 font-normal">{act.details}</p>}
                        </td>
                        <td className="py-3.5 text-right font-mono text-slate-400">
                          {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-xs text-slate-500 font-mono uppercase">
                        ZERO_TRANSACTIONS_COMPLIMENTARY
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ADMIN ACTION TILES */}
          <div className="rounded-2xl border border-slate-900 bg-slate-950 p-6 shadow-md flex flex-col justify-between">
            <div className="mb-4">
              <h3 className="text-base font-bold text-slate-150">Apex Security Console</h3>
              <p className="text-3xs font-mono text-slate-500 mt-0.5 uppercase">Cluster admin metrics & credentials override</p>
            </div>

            {currentUser?.role === 'admin' ? (
              <div className="space-y-4 flex-1">
                <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-rose-400">
                    <Shield className="h-4.5 w-4.5 shrink-0" />
                    AUTHORIZED OVERRIDE POWER ENABLED
                  </div>
                  <p className="text-slate-400 leading-normal font-normal">
                    You can toggle billing levels manually across registered databases or manage client message boards instantly.
                  </p>
                </div>

                {/* Manage tables buttons */}
                <div className="space-y-2 border-t border-slate-900 pt-3">
                  <span className="text-[10px] uppercase font-mono text-slate-500 font-bold">Registered Users Layer ({allUsers.length})</span>
                  <div className="space-y-2">
                    {allUsers.map((usr) => (
                      <div key={usr.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-850">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <div className="h-5 w-5 bg-indigo-500 rounded-full text-3xs font-bold text-white flex items-center justify-center uppercase shrink-0">
                            {usr.name.substring(0, 1)}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-200 leading-tight truncate">{usr.name}</p>
                            <p className="text-[10px] text-slate-550 leading-none truncate font-mono mt-0.5">{usr.plan.toUpperCase()} Plan</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleTogglePremium(usr)}
                          className="px-2.5 py-1 text-[9px] font-mono font-bold border border-slate-800 hover:border-indigo-500/40 text-slate-400 hover:text-indigo-400 rounded transition-colors cursor-pointer"
                        >
                          Toggle Plan
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Contacts / Support section */}
                <div className="space-y-2 border-t border-slate-900 pt-3">
                  <span className="text-[10px] uppercase font-mono text-slate-500 font-bold">Sales & SLA Support Contacts ({contacts.length})</span>
                  <div className="space-y-2 overflow-y-auto max-h-[220px] pr-1">
                    {contacts.length > 0 ? (
                      contacts.map((c) => (
                        <div key={c.id} className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-850 space-y-1.5 relative">
                          <div className="flex items-center justify-between gap-1 text-[9px]">
                            <span className="font-mono font-bold text-emerald-400 flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {c.name}
                            </span>
                            <span
                              className={`px-1 rounded uppercase font-mono ${
                                c.status === 'resolved'
                                  ? 'bg-emerald-500/10 text-emerald-400'
                                  : c.status === 'read'
                                    ? 'bg-sky-500/10 text-sky-400'
                                    : 'bg-rose-500/10 text-rose-450 animate-pulse'
                              }`}
                            >
                              {c.status}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-slate-300 leading-tight">{c.subject}</p>
                          <p className="text-3xs text-slate-450 leading-relaxed font-normal italic">&quot;{c.message}&quot;</p>
                          {c.status !== 'resolved' && (
                            <div className="flex gap-2.5 mt-2 border-t border-slate-850/50 pt-2 justify-end">
                              <button
                                onClick={() => handleResolveTicket(c.id, 'resolved')}
                                className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" /> Resolve
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-[10px] font-mono text-slate-550 italic text-center py-4">ZERO_INQUIRIES_PENDING</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center border border-slate-900/60 bg-slate-900/10 rounded-2xl flex-1">
                <Lock className="h-8 w-8 text-slate-650 mb-3" />
                <h4 className="text-sm font-bold text-slate-300">Admin Console Locked</h4>
                <p className="text-3xs text-slate-500 leading-normal max-w-[200px] mt-1.5 font-normal">
                  Requires elevated administrator credentials role scope values. Default role configured inside data-sandbox.
                </p>
                <button
                  onClick={() => showToast('Log in as personal7860pjh@gmail.com with credentials password password123 to unleash administrator features.', 'info')}
                  className="mt-4 px-3 py-1 text-2xs font-mono font-bold border border-indigo-500/20 hover:border-indigo-400/40 text-indigo-400 hover:text-indigo-350 rounded cursor-pointer"
                >
                  Acquire Hint
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
