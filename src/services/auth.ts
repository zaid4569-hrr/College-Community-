import {
  checkRateLimit,
  clearRateLimit,
  recordRateLimitAttempt,
  sanitizeText,
  verifyCsrfToken,
} from '../lib/security';
import type { User } from '../types';
import { dbService } from './db';

const SESSION_KEY = 'it_srpce_active_user_id_v1';

/**
 * Modular Authentication Service Layer
 * // TODO: Connect Firebase Auth here (signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged).
 * // TODO: Connect Supabase here (supabase.from('users').upsert(...) for user profile & role handling).
 */
export const authService = {
  getCurrentUser(): User | null {
    // TODO: Connect Firebase Auth `auth.currentUser` listener here
    const userId = localStorage.getItem(SESSION_KEY);
    if (!userId) return null;
    return dbService.getUserById(userId) ?? null;
  },

  signIn(email: string, _password: string, csrfToken?: string): User {
    if (!verifyCsrfToken(csrfToken)) {
      throw new Error('Invalid security token. Please refresh and try again.');
    }

    const rateCheck = checkRateLimit('auth_login', 5, 60_000, 30_000);
    if (!rateCheck.allowed) {
      dbService.addAuditLog({
        action: 'LOGIN_RATE_LIMITED',
        actor: sanitizeText(email),
        details: `Blocked brute-force login attempt for ${rateCheck.retryAfterSeconds}s`,
        severity: 'warning',
      });
      throw new Error(
        `Too many login attempts. Please wait ${rateCheck.retryAfterSeconds}s before retrying.`
      );
    }

    const normalizedEmail = sanitizeText(email).toLowerCase();
    const users = dbService.getUsers();
    const found = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!found) {
      recordRateLimitAttempt('auth_login');
      dbService.addAuditLog({
        action: 'LOGIN_FAILED',
        actor: normalizedEmail,
        details: 'Unknown account sign-in attempt',
        severity: 'warning',
      });
      throw new Error(
        'Invalid email or password. Please check your credentials or create an account.'
      );
    }

    clearRateLimit('auth_login');
    localStorage.setItem(SESSION_KEY, found.id);
    dbService.addAuditLog({
      action: found.role === 'admin' ? 'ADMIN_SIGN_IN' : 'MEMBER_SIGN_IN',
      actor: found.email,
      details: `Signed in with role=${found.role}`,
      severity: found.role === 'admin' ? 'security' : 'info',
    });
    return found;
  },

  signUp(
    payload: {
      fullName: string;
      email: string;
      branch: string;
      year: string;
      enrollmentNo: string;
      phone: string;
    },
    csrfToken?: string
  ): User {
    if (!verifyCsrfToken(csrfToken)) {
      throw new Error('Invalid security token. Please refresh and try again.');
    }

    const rateCheck = checkRateLimit('auth_signup', 4, 60_000, 30_000);
    if (!rateCheck.allowed) {
      throw new Error(
        `Rate limit reached. Please wait ${rateCheck.retryAfterSeconds}s before creating an account.`
      );
    }

    const normalizedEmail = sanitizeText(payload.email).toLowerCase();
    const existing = dbService
      .getUsers()
      .find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      recordRateLimitAttempt('auth_signup');
      throw new Error('An account with this email already exists. Please sign in.');
    }

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const newUser: User = {
      id: `usr_${Date.now()}`,
      fullName: sanitizeText(payload.fullName),
      email: normalizedEmail,
      role: 'member',
      membershipTier: 'free',
      titanId: `IT-SRPCE-2026-${randomDigits}`,
      branch: sanitizeText(payload.branch),
      year: sanitizeText(payload.year),
      enrollmentNo: sanitizeText(payload.enrollmentNo).toUpperCase(),
      phone: sanitizeText(payload.phone),
      avatarUrl: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
        payload.fullName
      )}&backgroundColor=a3e635,7c3aed&textColor=0f172a`,
      createdAt: new Date().toISOString(),
    };

    const saved = dbService.upsertUser(newUser, csrfToken);
    clearRateLimit('auth_signup');
    localStorage.setItem(SESSION_KEY, saved.id);
    return saved;
  },

  demoLogin(role: 'member' | 'admin', csrfToken?: string): User {
    if (!verifyCsrfToken(csrfToken)) {
      throw new Error('Invalid security token. Please refresh.');
    }
    const users = dbService.getUsers();
    const target =
      role === 'admin'
        ? users.find((u) => u.role === 'admin')
        : users.find((u) => u.role === 'member');
    if (!target) {
      throw new Error('Demo account unavailable.');
    }
    localStorage.setItem(SESSION_KEY, target.id);
    return target;
  },

  upgradeToProMembership(userId: string, csrfToken?: string): User {
    const user = dbService.getUserById(userId);
    if (!user) throw new Error('User not found.');
    const updated: User = {
      ...user,
      membershipTier: 'pro',
    };
    return dbService.upsertUser(updated, csrfToken);
  },

  signOut(): void {
    // TODO: Connect Firebase Auth `signOut(auth)` here
    localStorage.removeItem(SESSION_KEY);
  },
};
