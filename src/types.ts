/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Shared TypeScript types for full-stack SaaS platform

export interface User {
  id: string;
  name: string;
  email: string;
  company?: string;
  jobTitle?: string;
  bio?: string;
  isPremium: boolean;
  plan: 'free' | 'starter' | 'pro' | 'enterprise';
  role: 'user' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  userId: string;
  planId: 'free' | 'starter' | 'pro' | 'enterprise';
  status: 'active' | 'canceled' | 'past_due' | 'incomplete';
  amount: number;
  currency: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'resolved';
  createdAt: string;
}

export interface Activity {
  id: string;
  userId: string;
  userName: string;
  action: string;
  category: 'auth' | 'settings' | 'billing' | 'api' | 'support';
  timestamp: string;
  details?: string;
  ipAddress?: string;
}

export interface DashboardStats {
  totalUsers: number;
  premiumUsers: number;
  totalRevenue: number;
  monthlyGrowth: number;
  activeRate: number;
  growthSeries: { month: string; users: number; revenue: number }[];
  distributionSeries: { plan: string; value: number; color: string }[];
  recentActivities: Activity[];
  recentContacts: Contact[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
