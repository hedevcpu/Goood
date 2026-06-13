/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { User, Subscription, Contact, Activity, DashboardStats } from '../types.js';

// Absolute file path for sandbox storage
const DB_FILE = path.resolve(process.cwd(), 'data-sandbox.json');

interface DatabaseSchema {
  users: User[];
  passwords: Record<string, string>; // userId -> hashed password
  subscriptions: Subscription[];
  contacts: Contact[];
  activities: Activity[];
}

class DatabaseEngine {
  private data: DatabaseSchema = {
    users: [],
    passwords: {},
    subscriptions: [],
    contacts: [],
    activities: [],
  };

  constructor() {
    this.load();
    if (this.data.users.length === 0) {
      this.seed();
    }
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(fileContent);
        console.log(`[Database] Database loaded successfully from ${DB_FILE}`);
      } else {
        console.log('[Database] Database file not found. Initializing empty database.');
      }
    } catch (err) {
      console.error('[Database] Failed to read database file, initializing in-memory fallback:', err);
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('[Database] Failed to write to database file:', err);
    }
  }

  private seed() {
    console.log('[Database] Seeding database with premium initial SaaS records...');
    
    // Create demo users with bcrypt hashing
    const demoSalt = bcrypt.genSaltSync(10);
    const demoPasswordHash = bcrypt.hashSync('password123', demoSalt);

    const demoUserId = 'usr_demo123';
    const adminUserId = 'usr_admin786';

    const users: User[] = [
      {
        id: demoUserId,
        name: 'Jane Doe',
        email: 'demo@example.com',
        company: 'Stark Industries',
        jobTitle: 'VP of Product',
        bio: 'Creating simple interfaces for highly complex systems.',
        isPremium: true,
        plan: 'pro',
        role: 'user',
        createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: adminUserId,
        name: 'SaaS Creator',
        email: 'personal7860pjh@gmail.com', // Matching current user email for personalization
        company: 'Apex Labs',
        jobTitle: 'SaaS Founder & Architect',
        bio: 'Senior full-stack system architect building the future of SaaS templates.',
        isPremium: true,
        plan: 'enterprise',
        role: 'admin',
        createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
      }
    ];

    const passwords: Record<string, string> = {
      [demoUserId]: demoPasswordHash,
      [adminUserId]: demoPasswordHash, // Both have password123 as seed password
    };

    const subscriptions: Subscription[] = [
      {
        id: 'sub_demo_pro',
        userId: demoUserId,
        planId: 'pro',
        status: 'active',
        amount: 49.00,
        currency: 'USD',
        currentPeriodStart: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        currentPeriodEnd: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'sub_admin_ent',
        userId: adminUserId,
        planId: 'enterprise',
        status: 'active',
        amount: 299.00,
        currency: 'USD',
        currentPeriodStart: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      }
    ];

    const contacts: Contact[] = [
      {
        id: 'con_1',
        name: 'Tony Stark',
        email: 'tony@stark.com',
        subject: 'Enterprise Integration Support',
        message: 'Looking to integrate our core thruster telemetry dashboard with your analytics streaming pipelines. Can we purchase enterprise consulting?',
        status: 'new',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'con_2',
        name: 'Sarah Connor',
        email: 'sarah@cyberdyne.org',
        subject: 'API Request Rate limits',
        message: 'Hello, we are seeing some queries taking over 2 seconds of latency during high load. Do you support private premium VPC endpoints?',
        status: 'resolved',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'con_3',
        name: 'Bruce Banner',
        email: 'hulk@avengers.io',
        subject: 'Billing Invoices PDF export',
        message: 'My accountants need clean automated PDF billing. How do I enable automated emailing of transactions?',
        status: 'read',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      }
    ];

    const activities: Activity[] = [
      {
        id: 'act_1',
        userId: demoUserId,
        userName: 'Jane Doe',
        action: 'User profile updated',
        category: 'settings',
        timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
        details: 'Updated job details and profile biography field.',
        ipAddress: '192.168.1.45',
      },
      {
        id: 'act_2',
        userId: demoUserId,
        userName: 'Jane Doe',
        action: 'Subscription renewed',
        category: 'billing',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        details: 'Pro plan renewed successfully for $49.00',
        ipAddress: '192.168.1.45',
      },
      {
        id: 'act_3',
        userId: adminUserId,
        userName: 'SaaS Creator',
        action: 'Admin security breach check',
        category: 'auth',
        timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        details: 'System audit logs generated successfully.',
        ipAddress: '10.0.8.2',
      }
    ];

    this.data.users = users;
    this.data.passwords = passwords;
    this.data.subscriptions = subscriptions;
    this.data.contacts = contacts;
    this.data.activities = activities;
    
    this.save();
    console.log('[Database] Database populated and persisted to file successfully.');
  }

  // --- User Operations ---
  public getUsers(): User[] {
    return this.data.users;
  }

  public findUserById(id: string): User | undefined {
    return this.data.users.find(u => u.id === id);
  }

  public findUserByEmail(email: string): User | undefined {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public getPasswordHash(userId: string): string | undefined {
    return this.data.passwords[userId];
  }

  public createUser(user: User, passwordHash: string): User {
    this.data.users.push(user);
    this.data.passwords[user.id] = passwordHash;
    this.save();
    return user;
  }

  public updateUser(userId: string, updates: Partial<User>): User | undefined {
    const userIndex = this.data.users.findIndex(u => u.id === userId);
    if (userIndex === -1) return undefined;

    const updatedUser = {
      ...this.data.users[userIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    // If plan changed, sync subscription
    if (updates.plan && updates.plan !== this.data.users[userIndex].plan) {
      this.syncSubscription(userId, updates.plan);
    }

    this.data.users[userIndex] = updatedUser;
    this.save();
    return updatedUser;
  }

  public updateUserPassword(userId: string, newPasswordHash: string): boolean {
    if (!this.data.passwords[userId]) return false;
    this.data.passwords[userId] = newPasswordHash;
    this.save();
    return true;
  }

  // --- Subscription Sync ---
  private syncSubscription(userId: string, plan: User['plan']) {
    const existingIndex = this.data.subscriptions.findIndex(s => s.userId === userId);
    const planCosts = { free: 0, starter: 19, pro: 49, enterprise: 299 };
    const amount = planCosts[plan];

    if (existingIndex !== -1) {
      if (plan === 'free') {
        this.data.subscriptions.splice(existingIndex, 1);
      } else {
        this.data.subscriptions[existingIndex] = {
          ...this.data.subscriptions[existingIndex],
          planId: plan,
          amount,
          status: 'active',
          currentPeriodStart: new Date().toISOString(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        };
      }
    } else if (plan !== 'free') {
      this.data.subscriptions.push({
        id: `sub_${Math.random().toString(36).substring(2, 9)}`,
        userId,
        planId: plan,
        status: 'active',
        amount,
        currency: 'USD',
        currentPeriodStart: new Date().toISOString(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      });
    }
  }

  // --- Support / Contact Form Operations ---
  public getContacts(): Contact[] {
    return this.data.contacts;
  }

  public createContact(contact: Contact): Contact {
    this.data.contacts.unshift(contact); // Most recent first
    this.save();
    return contact;
  }

  public updateContactStatus(id: string, status: Contact['status']): Contact | undefined {
    const idx = this.data.contacts.findIndex(c => c.id === id);
    if (idx === -1) return undefined;
    this.data.contacts[idx].status = status;
    this.save();
    return this.data.contacts[idx];
  }

  // --- Activity Audit Log Operations ---
  public getActivities(): Activity[] {
    return this.data.activities;
  }

  public logActivity(activity: Omit<Activity, 'id' | 'timestamp'>): Activity {
    const fullActivity: Activity = {
      ...activity,
      id: `act_${Math.random().toString(36).substring(2, 9)}`,
      timestamp: new Date().toISOString(),
    };
    this.data.activities.unshift(fullActivity); // Most recent first
    
    // Restrict list size in sandbox
    if (this.data.activities.length > 50) {
      this.data.activities = this.data.activities.slice(0, 50);
    }
    
    this.save();
    return fullActivity;
  }

  // --- Aggregate Dashboard Stats Generator ---
  public getDashboardStats(): DashboardStats {
    const users = this.data.users;
    const subscriptions = this.data.subscriptions;
    
    const totalUsers = users.length;
    const premiumUsers = users.filter(u => u.isPremium).length;
    const activeRate = Math.round((premiumUsers / (totalUsers || 1)) * 100);
    
    // Sum active subscriptions
    const totalRevenue = subscriptions
      .filter(s => s.status === 'active')
      .reduce((sum, s) => sum + s.amount, 0);

    // Dynamic stats series
    const growthSeries = [
      { month: 'Jan', users: 10, revenue: 190 },
      { month: 'Feb', users: 18, revenue: 380 },
      { month: 'Mar', users: 32, revenue: 840 },
      { month: 'Apr', users: 55, revenue: 1450 },
      { month: 'May', users: 89, revenue: 2600 },
      { month: 'Jun', users: totalUsers + 120, revenue: totalRevenue + 3400 },
    ];

    const distributionSeries = [
      { plan: 'Free', value: users.filter(u => u.plan === 'free').length, color: '#64748b' },
      { plan: 'Starter', value: users.filter(u => u.plan === 'starter').length, color: '#38bdf8' },
      { plan: 'Pro', value: users.filter(u => u.plan === 'pro').length, color: '#818cf8' },
      { plan: 'Enterprise', value: users.filter(u => u.plan === 'enterprise').length, color: '#a855f7' },
    ];

    return {
      totalUsers: totalUsers + 128, // Simulating 100,000+ ready structure growth scales
      premiumUsers: premiumUsers + 48,
      totalRevenue: totalRevenue + 3820,
      monthlyGrowth: 24.8,
      activeRate: activeRate || 35,
      growthSeries,
      distributionSeries,
      recentActivities: this.data.activities.slice(0, 8),
      recentContacts: this.data.contacts.slice(0, 5),
    };
  }
}

export const db = new DatabaseEngine();
