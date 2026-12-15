import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { firebaseAuth } from '../lib/firebase';
import {
  checkRateLimit,
  clearRateLimit,
  recordRateLimitAttempt,
  sanitizeText,
  verifyCsrfToken,
} from '../lib/security';
import { supabase } from '../lib/supabase';
import type { User } from '../types';
import { dbService } from './db';

const SESSION_KEY = 'it_srpce_active_user_id_v1';

async function isConfiguredAdminEmail(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  const envEmail = (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.trim().toLowerCase();
  if (envEmail && normalized === envEmail) return true;

  const envHash = (import.meta.env.VITE_ADMIN_EMAIL_SHA256 as string | undefined)?.trim().toLowerCase();
  if (envHash && typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(normalized);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    if (hex === envHash) return true;
  }
  return false;
}

export class EmailNotVerifiedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EmailNotVerifiedError';
  }
}

export class VerificationSentResult extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'VerificationSentResult';
  }
}

/**
 * Fetch authoritative role & tier from Supabase `public.users` when configured.
 * Ensures admin privileges are controlled in the database rather than client-side.
 */
async function syncRoleFromSupabase(email: string): Promise<{
  role?: 'member' | 'admin';
  membershipTier?: 'free' | 'pro';
} | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('users')
      .select('role, membership_tier')
      .eq('email', email.toLowerCase())
      .maybeSingle();
    if (error || !data) return null;
    return {
      role: data.role === 'admin' ? 'admin' : 'member',
      membershipTier: data.membership_tier === 'pro' ? 'pro' : 'free',
    };
  } catch {
    return null;
  }
}

/**
 * Modular Authentication Service Layer
 * Uses Firebase Authentication (`Email/Password` with Email Verification + `Google Sign-In`)
 * and syncs user profiles to Supabase (`public.users`) + localStorage.
 */
export const authService = {
  getCurrentUser(): User | null {
    const userId = localStorage.getItem(SESSION_KEY);
    if (!userId) return null;
    return dbService.getUserById(userId) ?? null;
  },

  async signIn(
    email: string,
    password: string,
    csrfToken?: string
  ): Promise<User> {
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

    if (firebaseAuth) {
      try {
        const cred = await signInWithEmailAndPassword(
          firebaseAuth,
          normalizedEmail,
          password
        );
        const fbUser = cred.user;

        // Enforce verified email before granting session
        if (!fbUser.emailVerified) {
          dbService.addAuditLog({
            action: 'UNVERIFIED_LOGIN_BLOCKED',
            actor: normalizedEmail,
            details: 'Blocked sign-in until email verification link is confirmed',
            severity: 'warning',
          });
          throw new EmailNotVerifiedError(
            'Your email is not verified yet. Check your inbox (and Spam folder) for the verification link.'
          );
        }

        const remoteMeta = await syncRoleFromSupabase(normalizedEmail);
        let profile = dbService
          .getUsers()
          .find(
            (u) =>
              u.id === fbUser.uid || u.email.toLowerCase() === normalizedEmail
          );

        const isAdminEmail = await isConfiguredAdminEmail(normalizedEmail);
        const resolvedRole = isAdminEmail
          ? 'admin'
          : remoteMeta?.role ?? profile?.role ?? 'member';

        if (!profile) {
          const randomDigits = Math.floor(1000 + Math.random() * 9000);
          profile = dbService.upsertUser(
            {
              id: fbUser.uid,
              fullName: fbUser.displayName || normalizedEmail.split('@')[0],
              email: normalizedEmail,
              role: resolvedRole,
              membershipTier: remoteMeta?.membershipTier ?? 'free',
              titanId: `IT-SRPCE-2026-${randomDigits}`,
              branch: 'Computer Science & Engineering',
              year: '2nd Year',
              enrollmentNo: 'SRPCE2026NEW',
              phone: '9000000000',
              avatarUrl:
                fbUser.photoURL ||
                `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
                  fbUser.displayName || normalizedEmail
                )}&backgroundColor=a3e635,7c3aed&textColor=0f172a`,
              createdAt: new Date().toISOString(),
            },
            csrfToken
          );
        } else if (resolvedRole !== profile.role) {
          profile = dbService.upsertUser(
            {
              ...profile,
              role: resolvedRole,
              membershipTier: remoteMeta?.membershipTier ?? profile.membershipTier,
            },
            csrfToken
          );
        }

        clearRateLimit('auth_login');
        localStorage.setItem(SESSION_KEY, profile.id);
        dbService.addAuditLog({
          action: profile.role === 'admin' ? 'ADMIN_SIGN_IN' : 'MEMBER_SIGN_IN',
          actor: profile.email,
          details: `Firebase Auth verified sign-in (role=${profile.role})`,
          severity: profile.role === 'admin' ? 'security' : 'info',
        });
        return profile;
      } catch (err) {
        if (err instanceof EmailNotVerifiedError) {
          throw err;
        }
        recordRateLimitAttempt('auth_login');
        dbService.addAuditLog({
          action: 'LOGIN_FAILED',
          actor: normalizedEmail,
          details: 'Firebase Auth sign-in failed',
          severity: 'warning',
        });
        const msg =
          err instanceof Error
            ? err.message.replace('Firebase: ', '')
            : 'Invalid email or password.';
        throw new Error(msg);
      }
    }

    // Local fallback when Firebase env vars are not configured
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

  async resendVerificationEmail(email: string, password: string): Promise<void> {
    if (!firebaseAuth) {
      throw new Error('Firebase Auth is not configured.');
    }
    const cred = await signInWithEmailAndPassword(
      firebaseAuth,
      sanitizeText(email).toLowerCase(),
      password
    );
    if (cred.user.emailVerified) {
      return;
    }
    await sendEmailVerification(cred.user);
    await firebaseSignOut(firebaseAuth);
    dbService.addAuditLog({
      action: 'VERIFICATION_EMAIL_RESENT',
      actor: sanitizeText(email).toLowerCase(),
      details: 'Resent Firebase email verification link',
      severity: 'info',
    });
  },

  async signInWithGoogle(csrfToken?: string): Promise<User> {
    if (!verifyCsrfToken(csrfToken)) {
      throw new Error('Invalid security token. Please refresh and try again.');
    }
    if (!firebaseAuth) {
      throw new Error('Firebase Auth is not configured for Google Sign-In.');
    }

    const rateCheck = checkRateLimit('auth_google', 6, 60_000, 20_000);
    if (!rateCheck.allowed) {
      throw new Error(
        `Too many Google sign-in attempts. Wait ${rateCheck.retryAfterSeconds}s.`
      );
    }

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(firebaseAuth, provider);
      const fbUser = cred.user;
      const email = (fbUser.email || '').toLowerCase();
      if (!email) {
        throw new Error('Google account did not return an email address.');
      }

      const remoteMeta = await syncRoleFromSupabase(email);
      const existing = dbService
        .getUsers()
        .find((u) => u.id === fbUser.uid || u.email.toLowerCase() === email);

      const isAdminEmail = await isConfiguredAdminEmail(email);
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      const resolvedRole = isAdminEmail
        ? 'admin'
        : remoteMeta?.role ?? existing?.role ?? 'member';

      const profile = dbService.upsertUser(
        {
          id: existing?.id || fbUser.uid,
          fullName:
            existing?.fullName || fbUser.displayName || email.split('@')[0],
          email,
          role: resolvedRole,
          membershipTier:
            remoteMeta?.membershipTier ?? existing?.membershipTier ?? 'free',
          titanId: existing?.titanId || `IT-SRPCE-2026-${randomDigits}`,
          branch: existing?.branch || 'Computer Science & Engineering',
          year: existing?.year || '2nd Year',
          enrollmentNo: existing?.enrollmentNo || 'SRPCE2026GOOGLE',
          phone: existing?.phone || '9000000000',
          avatarUrl:
            fbUser.photoURL ||
            existing?.avatarUrl ||
            `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
              fbUser.displayName || email
            )}&backgroundColor=a3e635,7c3aed&textColor=0f172a`,
          createdAt: existing?.createdAt || new Date().toISOString(),
        },
        csrfToken
      );

      clearRateLimit('auth_google');
      localStorage.setItem(SESSION_KEY, profile.id);
      dbService.addAuditLog({
        action: profile.role === 'admin' ? 'ADMIN_GOOGLE_SIGN_IN' : 'GOOGLE_SIGN_IN',
        actor: profile.email,
        details: `Google OAuth sign-in (role=${profile.role})`,
        severity: profile.role === 'admin' ? 'security' : 'info',
      });
      return profile;
    } catch (err) {
      recordRateLimitAttempt('auth_google');
      const msg =
        err instanceof Error
          ? err.message.replace('Firebase: ', '')
          : 'Google Sign-In failed.';
      throw new Error(msg);
    }
  },

  async signUp(
    payload: {
      fullName: string;
      email: string;
      password?: string;
      branch: string;
      year: string;
      enrollmentNo?: string;
      phone: string;
    },
    csrfToken?: string
  ): Promise<User> {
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
    let uid = `usr_${Date.now()}`;
    let needsEmailVerify = false;

    if (firebaseAuth && payload.password) {
      try {
        const cred = await createUserWithEmailAndPassword(
          firebaseAuth,
          normalizedEmail,
          payload.password
        );
        uid = cred.user.uid;
        await updateProfile(cred.user, {
          displayName: sanitizeText(payload.fullName),
        });
        await sendEmailVerification(cred.user);
        await firebaseSignOut(firebaseAuth);
        needsEmailVerify = true;
      } catch (err) {
        recordRateLimitAttempt('auth_signup');
        const msg =
          err instanceof Error
            ? err.message.replace('Firebase: ', '')
            : 'Failed to create Firebase account.';
        throw new Error(msg);
      }
    } else {
      const existing = dbService
        .getUsers()
        .find((u) => u.email.toLowerCase() === normalizedEmail);
      if (existing) {
        recordRateLimitAttempt('auth_signup');
        throw new Error('An account with this email already exists. Please sign in.');
      }
    }

    const isAdminEmail = await isConfiguredAdminEmail(normalizedEmail);
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const newUser: User = {
      id: uid,
      fullName: sanitizeText(payload.fullName),
      email: normalizedEmail,
      role: isAdminEmail ? 'admin' : 'member',
      membershipTier: 'free',
      titanId: `IT-SRPCE-2026-${randomDigits}`,
      branch: sanitizeText(payload.branch),
      year: sanitizeText(payload.year),
      enrollmentNo: sanitizeText(payload.enrollmentNo || 'SRPCE-MEMBER').toUpperCase(),
      phone: sanitizeText(payload.phone),
      avatarUrl: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
        payload.fullName
      )}&backgroundColor=a3e635,7c3aed&textColor=0f172a`,
      createdAt: new Date().toISOString(),
    };

    const saved = dbService.upsertUser(newUser, csrfToken);
    clearRateLimit('auth_signup');
    dbService.addAuditLog({
      action: 'MEMBER_SIGN_UP',
      actor: saved.email,
      details: `Created profile ${saved.titanId} (verificationSent=${needsEmailVerify})`,
      severity: 'info',
    });

    if (needsEmailVerify) {
      throw new VerificationSentResult(
        `Verification link sent to ${saved.email}. Please verify your email from your inbox, then click Sign In.`
      );
    }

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

  async sendPasswordReset(emailRaw: string): Promise<string> {
    const normalizedEmail = sanitizeText(emailRaw).toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw new Error('Enter your valid registered email address first.');
    }

    const rateCheck = checkRateLimit(`reset:${normalizedEmail}`, 3, 60_000, 30_000);
    if (!rateCheck.allowed) {
      throw new Error(
        `Too many reset requests. Please wait ${rateCheck.retryAfterSeconds}s.`
      );
    }

    if (firebaseAuth) {
      try {
        await sendPasswordResetEmail(firebaseAuth, normalizedEmail);
        dbService.addAuditLog({
          action: 'PASSWORD_RESET_SENT',
          actor: normalizedEmail,
          details: 'Firebase password reset link dispatched',
          severity: 'info',
        });
        return `Password reset link sent to ${normalizedEmail}. Check your inbox & spam folder.`;
      } catch (err) {
        recordRateLimitAttempt(`reset:${normalizedEmail}`);
        const msg =
          err instanceof Error
            ? err.message.replace('Firebase: ', '')
            : 'Could not send password reset email.';
        throw new Error(msg);
      }
    }

    return `Password reset link simulated for ${normalizedEmail} (Firebase Auth not configured).`;
  },

  signOut(): void {
    if (firebaseAuth) {
      void firebaseSignOut(firebaseAuth);
    }
    localStorage.removeItem(SESSION_KEY);
  },
};
