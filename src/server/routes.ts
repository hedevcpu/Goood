/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db } from './db.js';
import { User, Contact } from '../types.js';

export const apiRouter = Router();

// Constant configuration secrets
const JWT_SECRET = process.env.JWT_SECRET || 'apex-super-secret-jwt-key-for-saas-100k';

// Helper: Custom Extended Request typing interface
export interface AuthenticatedRequest extends Request {
  user?: User;
}

// ==========================================
// SECURITY MIDDLEWARES
// ==========================================

// JWT Authorization Middleware
export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, error: 'Authorization token required. Access denied.' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };

    const user = db.findUserById(decoded.userId);
    if (!user) {
      res.status(401).json({ success: false, error: 'User associated with token no longer exists.' });
      return;
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ success: false, error: 'Session expired or invalid authorization token.' });
  }
}

// Role-based authorization middleware (for Admin views)
export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ success: false, error: 'Access denied: Admin privileges required.' });
    return;
  }
  next();
}

// Simple request rate-limiting simulation middleware
const ipRequestCounts: Record<string, { count: number; resetTime: number }> = {};
export function rateLimiter(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const timeframe = 60 * 1000; // 1 minute window
  const limit = 100; // 100 requests per minute

  if (!ipRequestCounts[ip] || now > ipRequestCounts[ip].resetTime) {
    ipRequestCounts[ip] = { count: 1, resetTime: now + timeframe };
    next();
  } else {
    ipRequestCounts[ip].count++;
    if (ipRequestCounts[ip].count > limit) {
      res.status(429).json({
        success: false,
        error: 'Too many requests generated from this IP. Please wait 60 seconds before crawling.',
      });
    } else {
      next();
    }
  }
}

// Apply Global Rate Limiting to API requests
apiRouter.use(rateLimiter);

// ==========================================
// AUTHENTICATION API ENDPOINTS
// ==========================================

// Register a new user
apiRouter.post('/auth/register', (req: Request, res: Response): void => {
  try {
    const { name, email, password, company } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ success: false, error: 'All primary fields (name, email, password) are strictly required.' });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({ success: false, error: 'Security constraint: Password must be at least 8 characters in length.' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ success: false, error: 'Please enter a valid, structured email address.' });
      return;
    }

    const existingUser = db.findUserByEmail(email);
    if (existingUser) {
      res.status(409).json({ success: false, error: 'A user account with this email address already exists.' });
      return;
    }

    // Hash secure password
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    const userId = `usr_${Math.random().toString(36).substring(2, 9)}`;
    const newUser: User = {
      id: userId,
      name,
      email: email.toLowerCase(),
      company: company || '',
      isPremium: false,
      plan: 'free',
      role: 'user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.createUser(newUser, passwordHash);

    // Track registration activity
    db.logActivity({
      userId: newUser.id,
      userName: newUser.name,
      action: 'Account registered',
      category: 'auth',
      details: `Successful registration of user ${newUser.email}`,
      ipAddress: req.ip,
    });

    const token = jwt.sign({ userId: newUser.id }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: { token, user: newUser },
    });
  } catch (err) {
    console.error('[API Auth] Register error:', err);
    res.status(500).json({ success: false, error: 'Internal system error during sign-up registration.' });
  }
});

// Login User
apiRouter.post('/auth/login', (req: Request, res: Response): void => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ success: false, error: 'Email and password parameters are required to authenticate.' });
      return;
    }

    const user = db.findUserByEmail(email);
    if (!user) {
      res.status(401).json({ success: false, error: 'Invalid email address or secure password.' });
      return;
    }

    const hash = db.getPasswordHash(user.id);
    if (!hash || !bcrypt.compareSync(password, hash)) {
      res.status(401).json({ success: false, error: 'Invalid email address or secure password.' });
      return;
    }

    // Log login activity
    db.logActivity({
      userId: user.id,
      userName: user.name,
      action: 'User login',
      category: 'auth',
      details: 'Successful credentials sign-in.',
      ipAddress: req.ip,
    });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: { token, user },
    });
  } catch (err) {
    console.error('[API Auth] Login error:', err);
    res.status(500).json({ success: false, error: 'Internal server error processing login verification.' });
  }
});

// Get self profile
apiRouter.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  res.status(200).json({ success: true, data: req.user });
});

// Update self profile information
apiRouter.put('/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const { name, company, jobTitle, bio } = req.body;
    const userId = req.user!.id;

    if (!name || name.trim() === '') {
      res.status(400).json({ success: false, error: 'Full name cannot be empty.' });
      return;
    }

    const updated = db.updateUser(userId, { name, company, jobTitle, bio });

    db.logActivity({
      userId,
      userName: name,
      action: 'Profile updated',
      category: 'settings',
      details: 'Modified basic user profile attributes.',
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: 'Profile records updated successfully.',
      data: updated,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Internal server error updating user profile metadata.' });
  }
});

// Update secure user password
apiRouter.put('/auth/me/password', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user!.id;

    if (!currentPassword || !newPassword) {
      res.status(400).json({ success: false, error: 'Both current password and new password are required.' });
      return;
    }

    if (newPassword.length < 8) {
      res.status(400).json({ success: false, error: 'Security policy: New password must be at least 8 characters long.' });
      return;
    }

    const hash = db.getPasswordHash(userId);
    if (!hash || !bcrypt.compareSync(currentPassword, hash)) {
      res.status(401).json({ success: false, error: 'Current password verification failed. Please try again.' });
      return;
    }

    const newSalt = bcrypt.genSaltSync(10);
    const newHash = bcrypt.hashSync(newPassword, newSalt);

    db.updateUserPassword(userId, newHash);

    db.logActivity({
      userId,
      userName: req.user!.name,
      action: 'Password changed',
      category: 'auth',
      details: 'Secure credential rotation completed.',
      ipAddress: req.ip,
    });

    res.status(200).json({ success: true, message: 'Password modified and updated successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Internal system error rotating credentials password.' });
  }
});

// ==========================================
// DASHBOARD & ANALYTICS API ENDPOINTS
// ==========================================

// Get Dashboard Aggregated Analytics
apiRouter.get('/dashboard/stats', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const stats = db.getDashboardStats();
    res.status(200).json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Error generating statistical metrics reports.' });
  }
});

// Get User's Activity Logs
apiRouter.get('/dashboard/activities', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const activities = db.getActivities();
    // Filter to user unless Admin
    const userRole = req.user!.role;
    const userActivities = userRole === 'admin' 
      ? activities 
      : activities.filter(a => a.userId === req.user!.id);

    res.status(200).json({ success: true, data: userActivities });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Error pulling activity transaction trails.' });
  }
});

// ==========================================
// BILLING & SUBSCRIPTION API ENDPOINTS
// ==========================================

// Update Subscription/Billing Plan tier
apiRouter.put('/billing/subscription', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const { plan } = req.body;
    const userId = req.user!.id;

    if (!plan || !['free', 'starter', 'pro', 'enterprise'].includes(plan)) {
      res.status(400).json({ success: false, error: 'Invalid or unsupported tier subscription plan specified.' });
      return;
    }

    const isPremium = plan !== 'free';
    const updated = db.updateUser(userId, { plan, isPremium });

    db.logActivity({
      userId,
      userName: req.user!.name,
      action: 'Subscription toggled',
      category: 'billing',
      details: `Plan level shifted to ${plan.toUpperCase()}`,
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: `Successfully subscribed to the ${plan} plan layer.`,
      data: updated,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Internal server error processing subscription change.' });
  }
});

// ==========================================
// SUPPORT & CONTACT API ENDPOINTS
// ==========================================

// Submit anonymous contact form
apiRouter.post('/support/contact', (req: Request, res: Response): void => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      res.status(400).json({ success: false, error: 'All fields (name, email, subject, message) are strictly required.' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ success: false, error: 'Please submit a valid email address.' });
      return;
    }

    const contactId = `con_${Math.random().toString(36).substring(2, 9)}`;
    const newContact: Contact = {
      id: contactId,
      name,
      email,
      subject,
      message,
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    db.createContact(newContact);

    // If matching active login, tag audit
    const potentialUser = db.findUserByEmail(email);
    db.logActivity({
      userId: potentialUser ? potentialUser.id : 'anonymous',
      userName: name,
      action: 'Support case submitted',
      category: 'support',
      details: `Contact request regarding: ${subject}`,
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      message: 'Your inquiry has been successfully sent. A representative will email you back shortly.',
      data: newContact,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Internal system error transmitting contact request.' });
  }
});

// View all contacts admin path
apiRouter.get('/support/contacts', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const contacts = db.getContacts();
    res.status(200).json({ success: true, data: contacts });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to extract support cases.' });
  }
});

// Update contact status admin path
apiRouter.put('/support/contacts/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['new', 'read', 'resolved'].includes(status)) {
      res.status(400).json({ success: false, error: 'Invalid status code.' });
      return;
    }

    const updated = db.updateContactStatus(id, status);
    if (!updated) {
      res.status(404).json({ success: false, error: 'Contact ticket index not found.' });
      return;
    }

    res.status(200).json({ success: true, data: updated, message: 'Ticket status logged.' });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to update ticket status.' });
  }
});
