import {
  SEED_BROADCASTS,
  SEED_COMMUNITY_MEMBERS,
  SEED_EVENTS,
  SEED_REGISTRATIONS,
  SEED_USERS,
} from '../data/seed';
import { sanitizeText, sanitizeUrl, verifyCsrfToken } from '../lib/security';
import { supabase } from '../lib/supabase';
import type {
  AuditLogEntry,
  BroadcastLog,
  CampusEvent,
  CommunityMember,
  ContactMessage,
  EventRegistration,
  User,
} from '../types';

const KEYS = {
  USERS: 'it_srpce_users_v1',
  EVENTS: 'it_srpce_events_v1',
  REGISTRATIONS: 'it_srpce_registrations_v1',
  MEMBERS: 'it_srpce_members_v1',
  BROADCASTS: 'it_srpce_broadcasts_v1',
  CONTACTS: 'it_srpce_contacts_v1',
  AUDIT_LOGS: 'it_srpce_audit_logs_v1',
};

function readStore<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return [...fallback];
    }
    return JSON.parse(raw) as T[];
  } catch {
    return [...fallback];
  }
}

function writeStore<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function assertCsrf(token?: string): void {
  if (!verifyCsrfToken(token)) {
    throw new Error('Security check failed (invalid session CSRF token). Please refresh.');
  }
}

let lastSupabaseError: string | null = null;

/**
 * Modular Database Service Layer
 * Syncs with Supabase PostgreSQL (`users`, `event_registrations`, `contact_messages`, `soc_audit_logs`)
 * and mirrors state in localStorage for fast UI responsiveness.
 */
export const dbService = {
  getLastSupabaseError(): string | null {
    return lastSupabaseError;
  },
  // ---------------- USERS ----------------
  getUsers(): User[] {
    // TODO: Connect Firestore `users` collection query here
    return readStore<User>(KEYS.USERS, SEED_USERS);
  },

  getUserById(id: string): User | undefined {
    return this.getUsers().find((u) => u.id === id);
  },

  upsertUser(user: User, csrfToken?: string): User {
    assertCsrf(csrfToken);
    const users = this.getUsers();
    const sanitized: User = {
      ...user,
      fullName: sanitizeText(user.fullName),
      branch: sanitizeText(user.branch),
      year: sanitizeText(user.year),
      enrollmentNo: sanitizeText(user.enrollmentNo).toUpperCase(),
      phone: sanitizeText(user.phone),
    };
    const idx = users.findIndex((u) => u.id === sanitized.id);
    if (idx >= 0) {
      users[idx] = sanitized;
    } else {
      users.unshift(sanitized);
    }
    writeStore(KEYS.USERS, users);

    if (supabase) {
      void supabase
        .from('users')
        .upsert(
          {
            id: sanitized.id,
            full_name: sanitized.fullName,
            email: sanitized.email,
            membership_tier: sanitized.membershipTier,
            titan_id: sanitized.titanId,
            branch: sanitized.branch,
            year: sanitized.year,
            enrollment_no: sanitized.enrollmentNo,
            phone: sanitized.phone,
            avatar_url: sanitized.avatarUrl,
            created_at: sanitized.createdAt,
          },
          { onConflict: 'email' }
        )
        .then(({ error }) => {
          if (error) {
            lastSupabaseError = `Users sync error (${error.code ?? 'DB'}): ${error.message}`;
          }
        });
    }

    return sanitized;
  },

  // ---------------- EVENTS ----------------
  getEvents(): CampusEvent[] {
    // TODO: Connect Firestore `events` collection query here
    return readStore<CampusEvent>(KEYS.EVENTS, SEED_EVENTS);
  },

  getEventById(id: string): CampusEvent | undefined {
    return this.getEvents().find((e) => e.id === id);
  },

  saveEvent(
    eventInput: Omit<CampusEvent, 'id' | 'createdAt'> & { id?: string },
    csrfToken?: string
  ): CampusEvent {
    assertCsrf(csrfToken);
    const events = this.getEvents();
    const sanitized: CampusEvent = {
      ...eventInput,
      id: eventInput.id || `evt_${Date.now()}`,
      title: sanitizeText(eventInput.title),
      tagline: sanitizeText(eventInput.tagline),
      description: sanitizeText(eventInput.description),
      bannerUrl: sanitizeUrl(eventInput.bannerUrl) || SEED_EVENTS[0].bannerUrl,
      venue: sanitizeText(eventInput.venue),
      prizePool: sanitizeText(eventInput.prizePool),
      organizerName: sanitizeText(eventInput.organizerName || 'Innovative Titans · SRPCE'),
      organizerContact: sanitizeText(eventInput.organizerContact || 'events@srpce.ac.in'),
      eligibility: sanitizeText(eventInput.eligibility || 'Open to all SRPCE students.'),
      rules: eventInput.rules.map((r) => sanitizeText(r)).filter(Boolean),
      judgingCriteria: (eventInput.judgingCriteria ?? []).map((j) => sanitizeText(j)).filter(Boolean),
      schedule: eventInput.schedule ?? [],
      createdAt:
        (eventInput.id && events.find((e) => e.id === eventInput.id)?.createdAt) ||
        new Date().toISOString(),
    };

    const idx = events.findIndex((e) => e.id === sanitized.id);
    if (idx >= 0) {
      events[idx] = sanitized;
    } else {
      events.unshift(sanitized);
    }
    writeStore(KEYS.EVENTS, events);
    return sanitized;
  },

  deleteEvent(eventId: string, csrfToken?: string): void {
    assertCsrf(csrfToken);
    const events = this.getEvents().filter((e) => e.id !== eventId);
    writeStore(KEYS.EVENTS, events);
    // Cascade-clean registrations for deleted event
    const regs = this.getRegistrations().filter((r) => r.eventId !== eventId);
    writeStore(KEYS.REGISTRATIONS, regs);
  },

  // ---------------- REGISTRATIONS ----------------
  getRegistrations(): EventRegistration[] {
    // TODO: Connect Firestore `registrations` collection query here
    return readStore<EventRegistration>(KEYS.REGISTRATIONS, SEED_REGISTRATIONS);
  },

  getRegistrationsByUser(userId: string): EventRegistration[] {
    return this.getRegistrations().filter((r) => r.userId === userId);
  },

  getRegistrationsByEvent(eventId: string): EventRegistration[] {
    return this.getRegistrations().filter((r) => r.eventId === eventId);
  },

  createRegistration(
    input: Omit<EventRegistration, 'id' | 'registrationCode' | 'status' | 'registeredAt'>,
    csrfToken?: string
  ): EventRegistration {
    assertCsrf(csrfToken);
    const regs = this.getRegistrations();
    const duplicate = regs.find(
      (r) => r.eventId === input.eventId && r.userId === input.userId
    );
    if (duplicate) {
      throw new Error('You have already registered for this event.');
    }

    const event = this.getEventById(input.eventId);
    if (!event) {
      throw new Error('Event not found.');
    }
    const currentCount = regs.filter((r) => r.eventId === input.eventId).length;
    if (currentCount >= event.maxSeats) {
      throw new Error('Registration closed: Maximum seat capacity reached.');
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const created: EventRegistration = {
      id: `reg_${Date.now()}`,
      registrationCode: `REG-IT-2026-${randomCode}`,
      eventId: input.eventId,
      userId: input.userId,
      userEmail: sanitizeText(input.userEmail),
      userName: sanitizeText(input.userName),
      teamName: input.teamName ? sanitizeText(input.teamName) : undefined,
      teamMembers: input.teamMembers.map((m) => sanitizeText(m)).filter(Boolean),
      branch: sanitizeText(input.branch),
      year: sanitizeText(input.year),
      enrollmentNo: sanitizeText(input.enrollmentNo).toUpperCase(),
      phone: sanitizeText(input.phone),
      status: 'CONFIRMED',
      registeredAt: new Date().toISOString(),
    };

    regs.unshift(created);
    writeStore(KEYS.REGISTRATIONS, regs);

    if (supabase) {
      void supabase
        .from('event_registrations')
        .insert({
          id: created.id,
          registration_code: created.registrationCode,
          event_id: created.eventId,
          user_id: created.userId,
          user_email: created.userEmail,
          user_name: created.userName,
          team_name: created.teamName ?? null,
          team_members: created.teamMembers,
          branch: created.branch,
          year: created.year,
          enrollment_no: created.enrollmentNo,
          phone: created.phone,
          status: created.status,
          registered_at: created.registeredAt,
        })
        .then(({ error }) => {
          if (error) {
            lastSupabaseError = `Registration sync error (${error.code ?? 'DB'}): ${error.message}`;
          }
        });
    }

    return created;
  },

  // ---------------- COMMUNITY DIRECTORY ----------------
  getCommunityMembers(): CommunityMember[] {
    // TODO: Connect Firestore `communityMembers` collection query here
    return readStore<CommunityMember>(KEYS.MEMBERS, SEED_COMMUNITY_MEMBERS);
  },

  saveCommunityMember(
    memberInput: Omit<CommunityMember, 'id'> & { id?: string },
    csrfToken?: string
  ): CommunityMember {
    assertCsrf(csrfToken);
    const members = this.getCommunityMembers();
    const sanitized: CommunityMember = {
      ...memberInput,
      id: memberInput.id || `mem_${Date.now()}`,
      fullName: sanitizeText(memberInput.fullName),
      yearAndBranch: sanitizeText(memberInput.yearAndBranch),
      roleTitle: sanitizeText(memberInput.roleTitle),
      domain: sanitizeText(memberInput.domain),
      bio: sanitizeText(memberInput.bio),
      avatarUrl: sanitizeUrl(memberInput.avatarUrl) || SEED_COMMUNITY_MEMBERS[0].avatarUrl,
      githubUrl: memberInput.githubUrl ? sanitizeUrl(memberInput.githubUrl) : undefined,
      linkedinUrl: memberInput.linkedinUrl ? sanitizeUrl(memberInput.linkedinUrl) : undefined,
    };

    const idx = members.findIndex((m) => m.id === sanitized.id);
    if (idx >= 0) {
      members[idx] = sanitized;
    } else {
      members.unshift(sanitized);
    }
    writeStore(KEYS.MEMBERS, members);
    return sanitized;
  },

  deleteCommunityMember(memberId: string, csrfToken?: string): void {
    assertCsrf(csrfToken);
    const members = this.getCommunityMembers().filter((m) => m.id !== memberId);
    writeStore(KEYS.MEMBERS, members);
  },

  // ---------------- BROADCAST EMAILS ----------------
  getBroadcastLogs(): BroadcastLog[] {
    // TODO: Connect Firestore `emailBroadcasts` + Resend / Nodemailer / Firebase Trigger Email extension here
    return readStore<BroadcastLog>(KEYS.BROADCASTS, SEED_BROADCASTS);
  },

  sendBroadcast(
    logInput: Omit<BroadcastLog, 'id' | 'sentAt' | 'providerStatus'>,
    csrfToken?: string
  ): BroadcastLog {
    assertCsrf(csrfToken);
    const logs = this.getBroadcastLogs();
    const created: BroadcastLog = {
      ...logInput,
      id: `bcast_${Date.now()}`,
      subject: sanitizeText(logInput.subject),
      body: sanitizeText(logInput.body),
      sentAt: new Date().toISOString(),
      providerStatus: 'DISPATCHED_MOCK',
    };
    logs.unshift(created);
    writeStore(KEYS.BROADCASTS, logs);
    return created;
  },

  // ---------------- CONTACT MESSAGES ----------------
  // TODO: Connect Supabase `supabase.from('contact_messages').select('*')` here
  getContactMessages(): ContactMessage[] {
    return readStore<ContactMessage>(KEYS.CONTACTS, []);
  },

  saveContactMessage(
    input: Omit<ContactMessage, 'id' | 'createdAt'>,
    csrfToken?: string
  ): ContactMessage {
    assertCsrf(csrfToken);
    const list = this.getContactMessages();
    const created: ContactMessage = {
      id: `msg_${Date.now()}`,
      name: sanitizeText(input.name),
      email: sanitizeText(input.email).toLowerCase(),
      phone: input.phone ? sanitizeText(input.phone) : undefined,
      message: sanitizeText(input.message),
      createdAt: new Date().toISOString(),
    };
    list.unshift(created);
    writeStore(KEYS.CONTACTS, list);

    if (supabase) {
      void supabase
        .from('contact_messages')
        .insert({
          id: created.id,
          name: created.name,
          email: created.email,
          phone: created.phone ?? null,
          message: created.message,
          created_at: created.createdAt,
        })
        .then(({ error }) => {
          if (error) {
            lastSupabaseError = `Contact sync error (${error.code ?? 'DB'}): ${error.message}`;
          }
        });
    }

    return created;
  },

  // ---------------- SECURITY & AUDIT LOGS ----------------
  // TODO: Connect Supabase `supabase.from('audit_logs')` or Firestore here
  getAuditLogs(): AuditLogEntry[] {
    return readStore<AuditLogEntry>(KEYS.AUDIT_LOGS, [
      {
        id: 'aud_init_01',
        action: 'SYSTEM_BOOT',
        actor: 'system@srpce.ac.in',
        details: 'RBAC, Zod validation, and CSRF token guard initialized.',
        severity: 'security',
        timestamp: new Date().toISOString(),
      },
    ]);
  },

  addAuditLog(
    entry: Omit<AuditLogEntry, 'id' | 'timestamp'>
  ): AuditLogEntry {
    const logs = this.getAuditLogs();
    const created: AuditLogEntry = {
      id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      action: sanitizeText(entry.action),
      actor: sanitizeText(entry.actor),
      details: sanitizeText(entry.details),
      severity: entry.severity,
      timestamp: new Date().toISOString(),
    };
    logs.unshift(created);
    writeStore(KEYS.AUDIT_LOGS, logs.slice(0, 150));

    if (supabase) {
      void supabase
        .from('soc_audit_logs')
        .insert({
          id: created.id,
          action: created.action,
          actor: created.actor,
          details: created.details,
          severity: created.severity,
          created_at: created.timestamp,
        })
        .then(({ error }) => {
          if (error) {
            lastSupabaseError = `SOC log sync error (${error.code ?? 'DB'}): ${error.message}`;
          }
        });
    }

    return created;
  },

  async syncFromSupabase(): Promise<{ ok: boolean; error?: string }> {
    if (!supabase) {
      return { ok: false, error: 'Supabase environment variables are not configured.' };
    }
    try {
      const [usersRes, regsRes, msgsRes, logsRes] = await Promise.all([
        supabase.from('users').select('*'),
        supabase.from('event_registrations').select('*'),
        supabase.from('contact_messages').select('*'),
        supabase
          .from('soc_audit_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100),
      ]);

      const firstError =
        usersRes.error || regsRes.error || msgsRes.error || logsRes.error;
      if (firstError) {
        lastSupabaseError = `${firstError.code ?? 'ERR'}: ${firstError.message}`;
        return { ok: false, error: lastSupabaseError };
      }

      lastSupabaseError = null;

      if (usersRes.data && usersRes.data.length > 0) {
        const mappedUsers: User[] = usersRes.data.map((r) => ({
          id: r.id,
          fullName: r.full_name,
          email: r.email,
          role: r.role,
          membershipTier: r.membership_tier,
          titanId: r.titan_id,
          branch: r.branch,
          year: r.year,
          enrollmentNo: r.enrollment_no,
          phone: r.phone,
          avatarUrl: r.avatar_url,
          createdAt: r.created_at,
        }));
        writeStore(KEYS.USERS, mappedUsers);
      }

      if (regsRes.data && regsRes.data.length > 0) {
        const mappedRegs: EventRegistration[] = regsRes.data.map((r) => ({
          id: r.id,
          registrationCode: r.registration_code,
          eventId: r.event_id,
          userId: r.user_id,
          userEmail: r.user_email,
          userName: r.user_name,
          teamName: r.team_name ?? undefined,
          teamMembers: r.team_members ?? [],
          branch: r.branch,
          year: r.year,
          enrollmentNo: r.enrollment_no,
          phone: r.phone,
          status: r.status,
          registeredAt: r.registered_at,
        }));
        writeStore(KEYS.REGISTRATIONS, mappedRegs);
      }

      if (msgsRes.data && msgsRes.data.length > 0) {
        const mappedMsgs: ContactMessage[] = msgsRes.data.map((r) => ({
          id: r.id,
          name: r.name,
          email: r.email,
          phone: r.phone ?? undefined,
          message: r.message,
          createdAt: r.created_at,
        }));
        writeStore(KEYS.CONTACTS, mappedMsgs);
      }

      if (logsRes.data && logsRes.data.length > 0) {
        const mappedLogs: AuditLogEntry[] = logsRes.data.map((r) => ({
          id: r.id,
          action: r.action,
          actor: r.actor,
          details: r.details,
          severity: r.severity,
          timestamp: r.created_at,
        }));
        writeStore(KEYS.AUDIT_LOGS, mappedLogs);
      }
      return { ok: true };
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unexpected Supabase sync failure';
      lastSupabaseError = msg;
      return { ok: false, error: msg };
    }
  },
};
