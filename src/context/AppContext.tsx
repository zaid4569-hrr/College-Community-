import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { firebaseAuth } from '../lib/firebase';
import { getCsrfToken } from '../lib/security';
import { authService } from '../services/auth';
import { dbService } from '../services/db';
import type {
  AuditLogEntry,
  BroadcastLog,
  CampusEvent,
  CommunityMember,
  ContactMessage,
  EventRegistration,
  User,
  UserRole,
} from '../types';

interface AppContextValue {
  user: User | null;
  role: UserRole;
  csrfToken: string;
  events: CampusEvent[];
  registrations: EventRegistration[];
  communityMembers: CommunityMember[];
  users: User[];
  broadcastLogs: BroadcastLog[];
  contactMessages: ContactMessage[];
  auditLogs: AuditLogEntry[];
  authModalOpen: boolean;
  authModalMode: 'signin' | 'signup';
  openAuthModal: (mode?: 'signin' | 'signup') => void;
  closeAuthModal: () => void;
  refreshAll: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signUp: (payload: {
    fullName: string;
    email: string;
    password: string;
    branch: string;
    year: string;
    enrollmentNo?: string;
    phone: string;
  }) => Promise<void>;
  demoLogin: (role: 'member' | 'admin') => void;
  signOut: () => void;
  upgradeToPro: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [csrfToken] = useState<string>(() => getCsrfToken());
  const [user, setUser] = useState<User | null>(() => authService.getCurrentUser());
  const [events, setEvents] = useState<CampusEvent[]>(() => dbService.getEvents());
  const [registrations, setRegistrations] = useState<EventRegistration[]>(() =>
    dbService.getRegistrations()
  );
  const [communityMembers, setCommunityMembers] = useState<CommunityMember[]>(() =>
    dbService.getCommunityMembers()
  );
  const [users, setUsers] = useState<User[]>(() => dbService.getUsers());
  const [broadcastLogs, setBroadcastLogs] = useState<BroadcastLog[]>(() =>
    dbService.getBroadcastLogs()
  );
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(() =>
    dbService.getContactMessages()
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    dbService.getAuditLogs()
  );

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');

  const refreshAll = useCallback(() => {
    setUser(authService.getCurrentUser());
    setEvents(dbService.getEvents());
    setRegistrations(dbService.getRegistrations());
    setCommunityMembers(dbService.getCommunityMembers());
    setUsers(dbService.getUsers());
    setBroadcastLogs(dbService.getBroadcastLogs());
    setContactMessages(dbService.getContactMessages());
    setAuditLogs(dbService.getAuditLogs());
  }, []);

  useEffect(() => {
    refreshAll();
    void dbService.syncFromSupabase().then(() => refreshAll());

    if (!firebaseAuth) return;
    const unsub = onAuthStateChanged(firebaseAuth, (fbUser) => {
      if (fbUser) {
        void dbService.syncFromSupabase().then(() => refreshAll());
      }
    });
    return () => unsub();
  }, [refreshAll]);

  const openAuthModal = useCallback((mode: 'signin' | 'signup' = 'signin') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const loggedIn = await authService.signIn(email, password, csrfToken);
      setUser(loggedIn);
      await dbService.syncFromSupabase();
      refreshAll();
      setAuthModalOpen(false);
    },
    [csrfToken, refreshAll]
  );

  const signInWithGoogle = useCallback(async () => {
    const loggedIn = await authService.signInWithGoogle(csrfToken);
    setUser(loggedIn);
    await dbService.syncFromSupabase();
    refreshAll();
    setAuthModalOpen(false);
  }, [csrfToken, refreshAll]);

  const signUp = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      password: string;
      branch: string;
      year: string;
      enrollmentNo?: string;
      phone: string;
    }) => {
      const created = await authService.signUp(payload, csrfToken);
      setUser(created);
      refreshAll();
      setAuthModalOpen(false);
    },
    [csrfToken, refreshAll]
  );

  const demoLogin = useCallback(
    (targetRole: 'member' | 'admin') => {
      const loggedIn = authService.demoLogin(targetRole, csrfToken);
      setUser(loggedIn);
      refreshAll();
      setAuthModalOpen(false);
    },
    [csrfToken, refreshAll]
  );

  const signOut = useCallback(() => {
    authService.signOut();
    setUser(null);
    refreshAll();
  }, [refreshAll]);

  const upgradeToPro = useCallback(() => {
    if (!user) return;
    const updated = authService.upgradeToProMembership(user.id, csrfToken);
    setUser(updated);
    refreshAll();
  }, [user, csrfToken, refreshAll]);

  const role: UserRole = user ? user.role : 'guest';

  return (
    <AppContext.Provider
      value={{
        user,
        role,
        csrfToken,
        events,
        registrations,
        communityMembers,
        users,
        broadcastLogs,
        contactMessages,
        auditLogs,
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        refreshAll,
        signIn,
        signInWithGoogle,
        signUp,
        demoLogin,
        signOut,
        upgradeToPro,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
