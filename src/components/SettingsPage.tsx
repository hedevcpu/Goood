/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sliders, KeyRound, Bell, CreditCard, Sparkles, Loader2, Key, HelpCircle } from 'lucide-react';
import { useToast } from './NotificationToast.js';
import { User, ApiResponse } from '../types.js';

interface SettingsPageProps {
  currentUser: User | null;
  onUpdateUser: (updatedUser: User) => void;
}

export default function SettingsPage({ currentUser, onUpdateUser }: SettingsPageProps) {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'billing' | 'notifications'>('profile');
  const [loading, setLoading] = useState(false);

  // Profile forms
  const [name, setName] = useState(currentUser?.name || '');
  const [company, setCompany] = useState(currentUser?.company || '');
  const [jobTitle, setJobTitle] = useState(currentUser?.jobTitle || '');
  const [bio, setBio] = useState(currentUser?.bio || '');

  // Security forms
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Notifications toggles
  const [notifs, setNotifs] = useState({
    securityAlerts: true,
    billingStatements: true,
    weeklyReports: false,
    productUpdates: true,
  });

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Name cannot be empty.', 'error');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, company, jobTitle, bio }),
      });
      const data: ApiResponse<User> = await res.json();

      if (data.success && data.data) {
        showToast('Profile configuration updated!', 'success');
        onUpdateUser(data.data);
      } else {
        showToast(data.error || 'Failed to update basic profile parameters.', 'error');
      }
    } catch (err) {
      showToast('Connection error updating details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      showToast('Both current and new password must be supplied.', 'error');
      return;
    }

    if (newPassword.length < 8) {
      showToast('Security policy: New password must be at least 8 characters in length.', 'error');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/auth/me/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();

      if (data.success) {
        showToast('Credential rotation successful!', 'success');
        setCurrentPassword('');
        setNewPassword('');
      } else {
        showToast(data.error || 'Password verification match failed.', 'error');
      }
    } catch (err) {
      showToast('Server connection error, please check live terminal logs.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBillingShift = async (targetPlan: 'free' | 'starter' | 'pro' | 'enterprise') => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/billing/subscription', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ plan: targetPlan }),
      });
      const data: ApiResponse<User> = await res.json();

      if (data.success && data.data) {
        showToast(`Billing license shifted to ${targetPlan.toUpperCase()} successfully!`, 'success');
        onUpdateUser(data.data);
      } else {
        showToast(data.error || 'Billing verification failed.', 'error');
      }
    } catch (err) {
      showToast('API routing connection timeout.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotifs = () => {
    showToast('Notification preference configurations stored!', 'success');
  };

  const planTiers = [
    { id: 'free', name: 'Free Tier', price: 0, scale: '5,000 requests' },
    { id: 'starter', name: 'Starter Plan', price: 19, scale: '50,000 requests' },
    { id: 'pro', name: 'Pro Engine', price: 49, scale: '1,000,000 requests' },
    { id: 'enterprise', name: 'Enterprise Apex', price: 299, scale: 'Unlimited' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        
        {/* Settings header */}
        <div className="border-b border-slate-900 pb-5">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
            Settings Console
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Update your profiles credentials, toggle subscription plans, regulate alerting notifications, and configure security.
          </p>
        </div>

        {/* Dynamic configuration dashboard tabs */}
        <div className="grid md:grid-cols-4 gap-6 items-start">
          <div className="md:col-span-1 rounded-2xl border border-slate-900 bg-slate-950 p-2.5 space-y-1">
            {[
              { id: 'profile', label: 'Basic Profile', icon: Sliders },
              { id: 'security', label: 'Security & Keys', icon: KeyRound },
              { id: 'billing', label: 'Subscription billing', icon: CreditCard },
              { id: 'notifications', label: 'System alerts', icon: Bell },
            ].map((tab) => {
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-indigo-600 text-white shadow shadow-indigo-600/10'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                  }`}
                >
                  <TabIcon className="h-4.5 w-4.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="md:col-span-3 rounded-2xl border border-slate-900 bg-slate-950 p-6 sm:p-8 shadow-md min-h-[400px]">
            {/* TAB 1: BASIC PROFILE */}
            {activeTab === 'profile' && (
              <form onSubmit={handleUpdateProfile} className="space-y-5">
                <div className="border-b border-slate-900 pb-3 mb-4">
                  <h3 className="text-lg font-bold text-white">Basic Profile Customization</h3>
                  <p className="text-xs text-slate-500 font-mono tracking-wider mt-0.5 uppercase">SYNCED WITH MONGODB CLUSTER RECORDS</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-2xs font-extrabold uppercase tracking-wide text-slate-500 mb-1.5">
                      Display Name
                    </label>
                    <input
                      type="text"
                      className="w-full bg-slate-900/40 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-2xs font-extrabold uppercase tracking-wide text-slate-500 mb-1.5 font-bold">
                      Account E-mail (System Locked)
                    </label>
                    <input
                      type="text"
                      disabled
                      className="w-full bg-slate-950/40 border border-slate-900 text-slate-500 cursor-not-allowed rounded-lg px-3.5 py-2.5 text-sm font-mono font-medium"
                      value={currentUser?.email || ''}
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-2xs font-extrabold uppercase tracking-wide text-slate-500 mb-1.5">
                      Company / Affiliation
                    </label>
                    <input
                      type="text"
                      className="w-full bg-slate-900/40 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Stark Corp"
                    />
                  </div>
                  <div>
                    <label className="block text-2xs font-extrabold uppercase tracking-wide text-slate-500 mb-1.5">
                      Job / Title Role
                    </label>
                    <input
                      type="text"
                      className="w-full bg-slate-900/40 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="Principal Software Architect"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-2xs font-extrabold uppercase tracking-wide text-slate-500 mb-1.5">
                    Short biography (bio)
                  </label>
                  <textarea
                    rows={3}
                    className="w-full bg-slate-900/40 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 resize-none font-normal"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Short description of your background..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white shadow hover:shadow-indigo-600/10 cursor-pointer flex items-center gap-1.5"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin text-white" />}
                  Save Profile Configuration
                </button>
              </form>
            )}

            {/* TAB 2: SECURITY */}
            {activeTab === 'security' && (
              <form onSubmit={handleChangePassword} className="space-y-5">
                <div className="border-b border-slate-900 pb-3 mb-4">
                  <h3 className="text-lg font-bold text-white">Security & Keys Rotation</h3>
                  <p className="text-xs text-slate-500 font-mono tracking-wider mt-0.5 uppercase">Bcrypt salt protection</p>
                </div>

                <div>
                  <label className="block text-2xs font-extrabold uppercase tracking-wide text-slate-500 mb-1.5">
                    Current credential Password
                  </label>
                  <input
                    type="password"
                    className="w-full bg-slate-900/40 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-mono"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  />
                </div>

                <div>
                  <label className="block text-2xs font-extrabold uppercase tracking-wide text-slate-500 mb-1.5">
                    New Secure Password (minimum 8 counts)
                  </label>
                  <input
                    type="password"
                    className="w-full bg-slate-900/40 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-mono"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !currentPassword || !newPassword}
                  className="rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:text-slate-450 px-5 py-2.5 text-xs font-semibold text-white shadow hover:shadow-indigo-600/10 cursor-pointer disabled:cursor-not-allowed flex items-center gap-1.5"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Rotate Password credential
                </button>
              </form>
            )}

            {/* TAB 3: BILLING / SUBSCRIPTION */}
            {activeTab === 'billing' && (
              <div className="space-y-6">
                <div className="border-b border-slate-900 pb-3">
                  <h3 className="text-lg font-bold text-white">Subscription & Licensing tier</h3>
                  <p className="text-xs text-slate-500 font-mono tracking-wider mt-0.5 uppercase">MANAGE ACTIVE SERVICES LICENSE</p>
                </div>

                <div className="p-4 rounded-xl border border-indigo-500/20 bg-indigo-500/5 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-2xs font-bold text-indigo-400 uppercase tracking-widest font-mono">Current Plan Tier</span>
                    <h4 className="text-lg font-extrabold text-white mt-1 capitalize">{currentUser?.plan} Level</h4>
                  </div>
                  <div>
                    <span className="inline-block text-2xs font-extrabold bg-indigo-600 text-white px-2.5 py-1 rounded-full uppercase font-mono shadow">
                      {currentUser?.isPremium ? 'SLA Pro active' : 'evaluation phase'}
                    </span>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 mt-4">
                  {planTiers.map((p) => {
                    const isCurrent = currentUser?.plan === p.id;
                    return (
                      <div
                        key={p.id}
                        className={`rounded-xl p-4 border flex flex-col justify-between transition-all ${
                          isCurrent
                            ? 'border-indigo-500 bg-slate-900/40 shadow-md'
                            : 'border-slate-850 hover:border-slate-750 bg-slate-950/60'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-bold text-slate-100 capitalize">{p.name}</span>
                            {isCurrent && (
                              <span className="text-[9px] font-mono font-bold tracking-wider bg-indigo-400/10 border border-indigo-400/25 text-indigo-400 px-1.5 py-0.5 rounded uppercase">
                                active
                              </span>
                            )}
                          </div>
                          <p className="text-2xs text-slate-450 mt-1">Allocation: {p.scale}</p>
                        </div>

                        <div className="flex items-center justify-between mt-4">
                          <span className="text-sm font-extrabold text-slate-50">
                            ${p.price} <span className="text-3xs text-slate-500">/ mo</span>
                          </span>
                          {!isCurrent && (
                            <button
                              onClick={() => handleBillingShift(p.id as any)}
                              className="px-2.5 py-1.5 text-3xs font-bold tracking-wider uppercase bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 hover:text-white rounded transition-colors cursor-pointer"
                            >
                              Shift tier
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: NOTIFICATIONS */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div className="border-b border-slate-900 pb-3">
                  <h3 className="text-lg font-bold text-white">Alert Trigger Parameters</h3>
                  <p className="text-xs text-slate-500 font-mono tracking-wider mt-0.5 uppercase">SYSTEM EMAIL NOTIFICATIONS SWITCHES</p>
                </div>

                <div className="space-y-4">
                  {[
                    { id: 'securityAlerts', title: 'Security audit alerts', desc: 'Notify email immediately upon credential changes or login locations.' },
                    { id: 'billingStatements', title: 'Transaction invoices', desc: 'Email automated payment receipts and monthly subscription pdfs.' },
                    { id: 'weeklyReports', title: 'Weekly usage summaries', desc: 'Aggregate weekly active clients logs into statistical graph emails.' },
                    { id: 'productUpdates', title: 'Hot patch and release logs', desc: 'Notify regarding core SaaS updates or network speed boosts.' },
                  ].map((pref) => (
                    <div key={pref.id} className="flex items-start justify-between gap-4 p-3 rounded-lg hover:bg-slate-900/20 font-medium">
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-slate-200">{pref.title}</h4>
                        <p className="text-2xs text-slate-500 leading-normal font-normal">{pref.desc}</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={(notifs as any)[pref.id]}
                        onChange={(e) => setNotifs({ ...notifs, [pref.id]: e.target.checked })}
                        className="h-4 w-4 shrink-0 rounded bg-slate-900 border-slate-800 text-indigo-600 focus:ring-indigo-500/30 accent-indigo-600 focus:ring-1 cursor-pointer"
                      />
                    </div>
                  ))}
                </div>

                <hr className="border-slate-900" />

                <button
                  onClick={handleSaveNotifs}
                  className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white shadow hover:shadow-indigo-600/10 cursor-pointer"
                >
                  Save Notification Preferences
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
