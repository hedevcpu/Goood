/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, LayoutDashboard, Settings, User, LogOut, ArrowRight, Layers, Mail, ShieldAlert } from 'lucide-react';
import { User as UserType } from '../types.js';

interface NavbarProps {
  currentUser: UserType | null;
  currentView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
}

export default function Navbar({ currentUser, currentView, onNavigate, onLogout }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const navItems = currentUser
    ? [
        { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
        { id: 'settings', name: 'Settings', icon: Settings },
        { id: 'profile', name: 'Profile', icon: User },
      ]
    : [
        { id: 'landing', name: 'Home', icon: Layers },
        { id: 'pricing', name: 'Pricing', icon: Layers },
        { id: 'contact', name: 'Contact Sales', icon: Mail },
      ];

  const planBadgeColors = {
    free: 'bg-slate-800 text-slate-400 border-slate-700',
    starter: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
    pro: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    enterprise: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo Brand */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => onNavigate(currentUser ? 'dashboard' : 'landing')}>
            <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.5)]">
              <Layers className="h-5 w-5 text-white" />
              <div className="absolute -inset-0.5 rounded-lg bg-indigo-500/30 blur opacity-30"></div>
            </div>
            <span className="text-lg font-bold tracking-tight text-white bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent">
              ApexSaaS
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:gap-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`group relative flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.name}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      className="absolute bottom-0 left-0 h-0.5 w-full bg-indigo-500"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}

            {currentUser && currentUser.role === 'admin' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <ShieldAlert className="h-3 w-3" />
                Admin Console
              </span>
            )}
          </div>

          {/* User Section (Right Side) */}
          <div className="hidden md:flex md:items-center md:gap-4">
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  onBlur={() => setTimeout(() => setProfileDropdownOpen(false), 200)}
                  className="flex items-center gap-2.5 rounded-full bg-slate-900/80 p-1.5 pr-3.5 border border-slate-800 text-slate-200 hover:text-white hover:border-slate-700 transition-all cursor-pointer"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-xs font-bold text-white uppercase">
                    {currentUser.name.substring(0, 2)}
                  </div>
                  <div className="flex flex-col items-start text-xs">
                    <span className="font-semibold leading-none">{currentUser.name}</span>
                    <span className="text-[10px] text-slate-400 mt-0.5 max-w-[100px] truncate">{currentUser.email}</span>
                  </div>
                </button>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {profileDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.1 }}
                      className="absolute right-0 mt-2.5 w-52 rounded-xl border border-slate-800 bg-slate-950 p-1.5 shadow-2xl"
                    >
                      <div className="px-3 py-2 border-b border-slate-900 mb-1">
                        <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Subscription Tier</span>
                        <div className={`mt-1.5 inline-block text-xs font-semibold px-2 py-0.5 rounded border capitalize ${planBadgeColors[currentUser.plan]}`}>
                          {currentUser.plan} Plan
                        </div>
                      </div>

                      <button
                        onClick={() => onNavigate('profile')}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-400 hover:bg-slate-900 hover:text-slate-100 transition-colors cursor-pointer"
                      >
                        <User className="h-4 w-4" />
                        My Profile
                      </button>

                      <button
                        onClick={() => onNavigate('settings')}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-400 hover:bg-slate-900 hover:text-slate-100 transition-colors cursor-pointer"
                      >
                        <Settings className="h-4 w-4" />
                        Account Settings
                      </button>

                      <hr className="my-1.5 border-slate-900" />

                      <button
                        onClick={onLogout}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => onNavigate('login')}
                  className="px-3.5 py-1.5 text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  onClick={() => onNavigate('signup')}
                  className="group flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 transition-all active:scale-[0.98] cursor-pointer"
                >
                  Start Flying Free
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile burger button */}
          <div className="flex items-center md:hidden gap-3">
            {currentUser && currentUser.role === 'admin' && (
              <span className="p-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <ShieldAlert className="h-4 w-4" />
              </span>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-slate-900 hover:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-slate-900 bg-slate-950 px-4 py-3 space-y-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center gap-3.5 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                    isActive ? 'bg-indigo-600/10 text-indigo-400' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {item.name}
                </button>
              );
            })}

            {currentUser ? (
              <div className="pt-3.5 border-t border-slate-900 mt-2 space-y-1">
                <div className="px-4 py-2 bg-slate-900/40 rounded-lg flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 font-bold uppercase text-white shrink-0">
                    {currentUser.name.substring(0, 2)}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-semibold text-slate-200 leading-tight">{currentUser.name}</p>
                    <p className="text-xs text-slate-400 truncate leading-tight mt-0.5">{currentUser.email}</p>
                  </div>
                  <div className={`text-[10px] font-semibold px-2 py-0.5 rounded border capitalize ${planBadgeColors[currentUser.plan]}`}>
                    {currentUser.plan}
                  </div>
                </div>

                <button
                  onClick={() => {
                    onNavigate('profile');
                    setMobileMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-3.5 rounded-lg px-4 py-3 text-sm text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                >
                  <User className="h-5 w-5" />
                  My Profile
                </button>

                <button
                  onClick={() => {
                    onNavigate('settings');
                    setMobileMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-3.5 rounded-lg px-4 py-3 text-sm text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                >
                  <Settings className="h-5 w-5" />
                  Account Settings
                </button>

                <button
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-3.5 rounded-lg px-4 py-3 text-sm text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors"
                >
                  <LogOut className="h-5 w-5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="pt-3.5 border-t border-slate-900 mt-2 flex flex-col gap-2.5">
                <button
                  onClick={() => {
                    onNavigate('login');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-center py-2.5 rounded-lg hover:bg-slate-900 text-slate-300 font-semibold text-sm"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    onNavigate('signup');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-center py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow"
                >
                  Sign Up Free
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
