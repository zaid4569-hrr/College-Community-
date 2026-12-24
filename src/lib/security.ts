import { z } from 'zod';

/**
 * XSS Protection: Strip HTML tags, script payloads, and dangerous event handlers
 * from user-supplied strings before persistence or rendering.
 */
export function sanitizeText(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim();
}

const SQLI_PATTERN =
  /(\b(union\s+select|drop\s+table|insert\s+into|delete\s+from|update\s+\w+\s+set|alter\s+table|exec(\s|\+)+(s|x)p\w+)\b|--|;\s*--|\/\*[\s\S]*?\*\/|'\s+or\s+['\d]+=)/i;

/**
 * Detects common SQL injection signatures in untrusted user input.
 */
export function detectSqlInjection(input: string): boolean {
  return SQLI_PATTERN.test(input);
}

/**
 * Combined XSS + SQLi strict sanitizer for forms, search bars, and DB writes.
 */
export function sanitizeStrictInput(input: string): string {
  return sanitizeText(input)
    .replace(/--|\/\*|\*\//g, '')
    .replace(/[';]/g, '')
    .trim();
}

/**
 * Canonicalizes email addresses to prevent Unicode homoglyph / compatibility
 * encoding bypasses (NFKC normalization + invisible char stripping + ASCII check).
 */
export function canonicalizeEmail(raw: string): string {
  const normalized = raw
    .normalize('NFKC')
    .replace(/[\u0000-\u001F\u007F\u200B-\u200D\uFEFF]/g, '')
    .trim()
    .toLowerCase();

  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(normalized)) {
    throw new Error('Enter a valid standard ASCII email address.');
  }
  return normalized;
}

export function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * CSRF-Safe Mock Token Pattern
 * Generates a per-session cryptographic-style token stored in sessionStorage
 * and verified on state-mutating service calls.
 */
const CSRF_STORAGE_KEY = 'it_srpce_csrf_token';

export function getCsrfToken(): string {
  let token = sessionStorage.getItem(CSRF_STORAGE_KEY);
  if (!token) {
    const array = new Uint8Array(24);
    crypto.getRandomValues(array);
    token = Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('');
    sessionStorage.setItem(CSRF_STORAGE_KEY, token);
  }
  return token;
}

export function verifyCsrfToken(token: string | undefined): boolean {
  if (!token) return false;
  const expected = sessionStorage.getItem(CSRF_STORAGE_KEY);
  return Boolean(expected && token === expected);
}

/**
 * Password Strength / Level Checker
 * Enforces 8+ characters and scores complexity across 4 criteria.
 */
export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too Short' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  if (!checks.minLength) {
    return { score: 0, label: 'Too Short', checks };
  }

  const passed = Object.values(checks).filter(Boolean).length;
  if (passed <= 1) return { score: 1, label: 'Weak', checks };
  if (passed === 2) return { score: 2, label: 'Fair', checks };
  if (passed === 3) return { score: 3, label: 'Good', checks };
  return { score: 4, label: 'Strong', checks };
}

/**
 * Client-side Rate-Limiting Simulation
 * Mirror with Firebase App Check / Supabase Edge Functions rate-limiting in production.
 */
interface RateLimitRecord {
  attempts: number[];
  blockedUntil?: number;
}

const rateLimitStore = new Map<string, RateLimitRecord>();

export function checkRateLimit(
  actionKey: string,
  maxAttempts = 5,
  windowMs = 60_000,
  cooldownMs = 30_000
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const record = rateLimitStore.get(actionKey) ?? { attempts: [] };

  if (record.blockedUntil && now < record.blockedUntil) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((record.blockedUntil - now) / 1000),
    };
  }

  const recent = record.attempts.filter((ts) => now - ts < windowMs);
  if (recent.length >= maxAttempts) {
    record.blockedUntil = now + cooldownMs;
    record.attempts = recent;
    rateLimitStore.set(actionKey, record);
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(cooldownMs / 1000),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordRateLimitAttempt(actionKey: string): void {
  const now = Date.now();
  const record = rateLimitStore.get(actionKey) ?? { attempts: [] };
  record.attempts.push(now);
  rateLimitStore.set(actionKey, record);
}

export function clearRateLimit(actionKey: string): void {
  rateLimitStore.delete(actionKey);
}

/**
 * Zod Validation Schemas
 * Allows any valid user email (personal or college) and enforces 8+ char password.
 */
export const signInSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long'),
});

export const signUpSchema = signInSchema.extend({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(80, 'Name is too long'),
  branch: z.string().optional().default('Not set'),
  year: z.string().optional().default('Not set'),
  enrollmentNo: z
    .string()
    .trim()
    .max(20, 'Enrollment / Roll No. is too long')
    .optional()
    .default(''),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91)?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number (+91)'),
});

export const eventRegistrationSchema = z.object({
  teamName: z
    .string()
    .trim()
    .max(60, 'Team name must be under 60 characters')
    .optional(),
  teamMembersRaw: z.string().trim().max(300).optional(),
  branch: z.string().min(2, 'Branch is required'),
  year: z.string().min(2, 'Academic year is required'),
  enrollmentNo: z
    .string()
    .trim()
    .regex(
      /^[A-Za-z0-9-]{6,20}$/,
      'Enrollment / Roll No. must be 6–20 alphanumeric characters'
    ),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  agreeRules: z.literal(true, {
    error: 'You must agree to the event rules and SRPCE code of conduct',
  }),
});

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Your name is required').max(80),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^[6-9]\d{9}$/.test(v), {
      message: 'Enter a valid 10-digit mobile number',
    }),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(1500),
});

export const adminEventSchema = z.object({
  title: z.string().trim().min(4, 'Title must be at least 4 characters').max(100),
  tagline: z.string().trim().min(6, 'Tagline must be at least 6 characters').max(140),
  description: z.string().trim().min(20, 'Description must be at least 20 characters'),
  bannerUrl: z.string().trim().url('Provide a valid https:// banner image URL'),
  date: z.string().min(1, 'Event date & time is required'),
  registrationDeadline: z.string().min(1, 'Registration deadline is required'),
  mode: z.enum(['Offline - SRPCE Campus', 'Online', 'Hybrid']),
  venue: z.string().trim().min(3, 'Venue is required'),
  category: z.enum([
    'Hackathon',
    'Workshop',
    'Tech Talk',
    'Coding Contest',
    'Ideathon',
  ]),
  price: z.coerce.number().min(0, 'Price cannot be negative').max(10000),
  maxSeats: z.coerce.number().int().min(5, 'Minimum 5 seats').max(2000),
  prizePool: z.string().trim().min(2, 'Specify prize pool or Perks'),
  isTeamEvent: z.boolean(),
  minTeamSize: z.coerce.number().int().min(1).max(10),
  maxTeamSize: z.coerce.number().int().min(1).max(10),
  rules: z.array(z.string().trim().min(3)).min(1, 'Add at least one rule'),
});

export const communityMemberSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(80),
  yearAndBranch: z.string().trim().min(2, 'Year & branch is required').max(60),
  roleTitle: z.string().trim().min(2, 'Role/title is required').max(60),
  group: z.enum([
    'Faculty Coordinator',
    'Core Committee Lead',
    'Verified Community Member',
  ]),
  domain: z.string().trim().min(2, 'Domain is required').max(40),
  isVerifiedTitan: z.boolean(),
  avatarUrl: z.string().trim().url('Provide a valid avatar URL'),
  githubUrl: z.string().trim().optional(),
  linkedinUrl: z.string().trim().optional(),
  bio: z.string().trim().min(8, 'Short bio is required').max(220),
});

export const broadcastSchema = z.object({
  audience: z.enum(['all', 'pro', 'event', 'selected']),
  eventId: z.string().optional(),
  subject: z.string().trim().min(4, 'Subject is required').max(120),
  body: z.string().trim().min(15, 'Message body must be at least 15 characters').max(3000),
});
