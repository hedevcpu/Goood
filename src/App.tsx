/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar.js';
import LandingPage from './components/LandingPage.js';
import AuthPage from './components/AuthPage.js';
import Dashboard from './components/Dashboard.js';
import SettingsPage from './components/SettingsPage.js';
import ProfilePage from './components/ProfilePage.js';
import { ToastProvider, useToast } from './components/NotificationToast.js';
import { User, AuthResponse } from './types.js';

function AppContent() {
  const { showToast } = useToast();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<string>('landing');
  const [loading, setLoading] = useState<boolean>(true);

  // Synchronize authentication state on startup
  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();

        if (data.success && data.data) {
          setCurrentUser(data.data);
          setCurrentView('dashboard'); // Forward registered users straight to analytics
        } else {
          // Token expired or server rejected - clear state
          localStorage.removeItem('token');
          showToast('Session expired, please sign in to renew license.', 'info');
        }
      } catch (err) {
        console.error('[Session Sync] Failed connecting to backend cluster:', err);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  const handleAuthSuccess = (authData: AuthResponse) => {
    localStorage.setItem('token', authData.token);
    setCurrentUser(authData.user);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    setCurrentView('landing');
    showToast('Signed out of system security core.', 'success');
  };

  const handleNavigate = (view: string) => {
    // Session guards
    if (['dashboard', 'settings', 'profile'].includes(view) && !currentUser) {
      setCurrentView('login');
      return;
    }
    setCurrentView(view);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-100">
        <div className="h-6 w-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-xs font-mono tracking-wider text-slate-500 uppercase">SYNCHRONIZING_PLATFORM_CYCLES...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Dynamic Header */}
      <Navbar
        currentUser={currentUser}
        currentView={currentView}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />

      {/* Main Viewport Router */}
      <main className="flex-1">
        {currentView === 'landing' && <LandingPage onNavigate={handleNavigate} />}
        
        {(currentView === 'login' || currentView === 'signup') && (
          <AuthPage
            initialMode={currentView === 'login' ? 'login' : 'signup'}
            onAuthSuccess={handleAuthSuccess}
            onNavigateHome={() => setCurrentView('landing')}
          />
        )}

        {currentView === 'dashboard' && (
          <Dashboard
            currentUser={currentUser}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'settings' && (
          <SettingsPage
            currentUser={currentUser}
            onUpdateUser={(updated) => setCurrentUser(updated)}
          />
        )}

        {currentView === 'profile' && (
          <ProfilePage
            currentUser={currentUser}
            onUpdateUser={(updated) => setCurrentUser(updated)}
          />
        )}

        {currentView === 'pricing' && <LandingPage onNavigate={handleNavigate} />}
        {currentView === 'contact' && <LandingPage onNavigate={handleNavigate} />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
