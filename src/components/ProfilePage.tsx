/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User as UserIcon, Briefcase, Mail, Building2, Calendar, ShieldCheck, FileKey, CheckSquare, Pencil, Loader2 } from 'lucide-react';
import { useToast } from './NotificationToast.js';
import { User, ApiResponse } from '../types.js';

interface ProfilePageProps {
  currentUser: User | null;
  onUpdateUser: (updatedUser: User) => void;
}

export default function ProfilePage({ currentUser, onUpdateUser }: ProfilePageProps) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(currentUser?.name || '');
  const [company, setCompany] = useState(currentUser?.company || '');
  const [jobTitle, setJobTitle] = useState(currentUser?.jobTitle || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Profile display name is required.', 'error');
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
        showToast('Basic credentials profile details updated successfully.', 'success');
        onUpdateUser(data.data);
        setEditing(false);
      } else {
        showToast(data.error || 'Failed to update user profile logs.', 'error');
      }
    } catch (err) {
      showToast('Error connecting back to the database cluster.', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return null;

  const planBadgeColors = {
    free: 'bg-slate-800 text-slate-450 border-slate-700',
    starter: 'bg-sky-500/10 text-sky-450 border-sky-500/20',
    pro: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    enterprise: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        
        {/* Profile Card layout */}
        <div className="rounded-3xl border border-slate-900 bg-slate-950 shadow-xl overflow-hidden relative">
          {/* Header Splash banner */}
          <div className="h-32 bg-gradient-to-r from-indigo-950 to-purple-950 relative overflow-hidden flex items-end px-6 sm:px-8 pb-4">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(79,70,229,0.3),transparent_60%)]"></div>
            <div className="absolute top-4 right-4 flex gap-1.5 font-mono text-[9px] bg-slate-950/60 border border-slate-800 pointer-events-none px-2 py-0.5 rounded text-indigo-400 font-bold">
              SYS::PASSPORT_VERIFIED
            </div>
          </div>

          <div className="p-6 sm:p-8 bg-slate-950 relative">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 mb-6">
              {/* Dynamic avatar letter */}
              <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white font-extrabold text-3xl sm:text-4xl flex items-center justify-center border-4 border-slate-950 shadow-2xl shrink-0 uppercase">
                {currentUser.name.substring(0, 2)}
              </div>

              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-750 hover:text-white px-3.5 py-1.5 text-2xs font-semibold text-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer mt-2"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit core profile
                </button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleUpdate} className="space-y-4 max-w-xl">
                <div>
                  <label className="block text-2xs font-extrabold uppercase tracking-wide text-slate-500 mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    className="w-full bg-slate-900/40 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-2xs font-extrabold uppercase tracking-wide text-slate-500 mb-1">
                      Organization Company
                    </label>
                    <input
                      type="text"
                      className="w-full bg-slate-900/40 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-2xs font-extrabold uppercase tracking-wide text-slate-500 mb-1">
                      Core Job/Title Role
                    </label>
                    <input
                      type="text"
                      className="w-full bg-slate-900/40 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-2xs font-extrabold uppercase tracking-wide text-slate-500 mb-1">
                    Short Biography
                  </label>
                  <textarea
                    rows={2}
                    className="w-full bg-slate-900/40 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 resize-none font-normal"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow flex items-center gap-1 cursor-pointer"
                  >
                    {loading && <Loader2 className="h-4.5 w-4.5 animate-spin" />}
                    Confirm Shifts
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setName(currentUser.name);
                      setCompany(currentUser.company || '');
                      setJobTitle(currentUser.jobTitle || '');
                      setBio(currentUser.bio || '');
                    }}
                    className="rounded-lg bg-slate-900 border border-slate-850 hover:border-slate-800 px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    Discard Changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-100 leading-none">{currentUser.name}</h2>
                    <div className={`mt-1 sm:mt-0 inline-block text-2xs font-extrabold px-3 py-0.5 rounded-full border capitalise max-w-max ${planBadgeColors[currentUser.plan]}`}>
                      {currentUser.plan} Plan Subscriber
                    </div>
                  </div>
                  {currentUser.jobTitle && currentUser.company ? (
                    <p className="text-indigo-400 mt-2 font-semibold text-sm flex items-center gap-1.5 font-normal">
                      <Briefcase className="h-4 w-4" />
                      {currentUser.jobTitle} at {currentUser.company}
                    </p>
                  ) : (
                    <p className="text-slate-500 mt-2 text-xs italic font-normal">No occupation metrics documented.</p>
                  )}
                </div>

                {currentUser.bio ? (
                  <p className="text-sm font-normal text-slate-350 leading-relaxed bg-slate-900/10 border border-slate-900 p-4 rounded-xl italic">
                    &quot;{currentUser.bio}&quot;
                  </p>
                ) : (
                  <p className="text-slate-500 text-xs italic font-normal">Biography description currently blank.</p>
                )}

                {/* Subsystem facts */}
                <div className="grid sm:grid-cols-2 gap-4 border-t border-slate-900 pt-6 text-sm">
                  <div className="space-y-4">
                    <span className="text-2xs font-extrabold uppercase font-mono text-slate-550">Passport Account details</span>
                    
                    <div className="flex items-center gap-3 font-semibold text-slate-300">
                      <Mail className="h-4.5 w-4.5 text-slate-500" />
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-bold font-mono">Email Gateway</p>
                        <p className="mt-0.5 font-mono">{currentUser.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 font-semibold text-slate-300">
                      <Calendar className="h-4.5 w-4.5 text-slate-500" />
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-bold font-mono">Creation timestamp</p>
                        <p className="mt-0.5 font-normal">{new Date(currentUser.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <span className="text-2xs font-extrabold uppercase font-mono text-slate-550">Security Access Privileges</span>

                    <div className="flex items-center gap-3 font-semibold text-slate-300">
                      <FileKey className="h-4.5 w-4.5 text-slate-500" />
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-bold font-mono">Credentials category</p>
                        <p className="mt-0.5">{currentUser.role === 'admin' ? 'SYSTEM_ROOT_ADMINISTRATOR' : 'CLIENT_DEVELOPER'}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 font-semibold text-slate-300">
                      <ShieldCheck className="h-4.5 w-4.5 text-slate-500" />
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-bold font-mono">Active token signatures</p>
                        <p className="mt-0.5">TLS Hash SHA-256 (Signed JWT)</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
