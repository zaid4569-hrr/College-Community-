export type UserRole = 'guest' | 'member' | 'admin';

export type MembershipTier = 'free' | 'pro';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: Exclude<UserRole, 'guest'>;
  membershipTier: MembershipTier;
  titanId: string; // e.g., IT-SRPCE-2026-0104
  branch: string;
  year: string;
  enrollmentNo: string;
  phone: string;
  avatarUrl: string;
  emailOptOut?: boolean;
  dpdpConsentAt?: string;
  createdAt: string;
}

export type EventMode = 'Offline - SRPCE Campus' | 'Online' | 'Hybrid';

export type EventCategory =
  | 'Hackathon'
  | 'Workshop'
  | 'Tech Talk'
  | 'Coding Contest'
  | 'Ideathon';

export interface EventScheduleItem {
  time: string;
  title: string;
  description: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  tagline: string;
  description: string;
  bannerUrl: string;
  date: string; // ISO string
  registrationDeadline: string; // ISO string
  mode: EventMode;
  venue: string;
  category: EventCategory;
  price: number; // 0 for Free
  maxSeats: number;
  isTeamEvent: boolean;
  minTeamSize: number;
  maxTeamSize: number;
  prizePool: string;
  organizerName: string;
  organizerContact: string;
  rules: string[];
  eligibility: string;
  judgingCriteria: string[];
  schedule: EventScheduleItem[];
  createdAt: string;
}

export interface EventRegistration {
  id: string;
  registrationCode: string; // e.g., REG-IT-2026-8492
  eventId: string;
  userId: string;
  userEmail: string;
  userName: string;
  teamName?: string;
  teamMembers: string[];
  branch: string;
  year: string;
  enrollmentNo: string;
  phone: string;
  status: 'CONFIRMED';
  registeredAt: string;
}

export type MemberGroup =
  | 'Faculty Coordinator'
  | 'Core Committee Lead'
  | 'Verified Community Member';

export interface CommunityMember {
  id: string;
  fullName: string;
  avatarUrl: string;
  yearAndBranch: string; // e.g., "3rd Year CSE" or "Faculty · CSE Dept"
  roleTitle: string; // e.g., "Web Lead", "Cybersecurity", "Faculty Advisor"
  group: MemberGroup;
  domain: string;
  isVerifiedTitan: boolean;
  githubUrl?: string;
  linkedinUrl?: string;
  bio: string;
}

export type BroadcastAudience = 'all' | 'pro' | 'event' | 'selected';

export interface BroadcastLog {
  id: string;
  subject: string;
  body: string;
  audience: BroadcastAudience;
  eventId?: string;
  eventTitle?: string;
  recipientEmails: string[];
  recipientCount: number;
  sentBy: string;
  sentAt: string;
  providerStatus: 'DISPATCHED_MOCK'; // Ready for Resend / Nodemailer / Firebase Trigger Email
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  actor: string;
  details: string;
  severity: 'info' | 'warning' | 'security';
  timestamp: string;
}

