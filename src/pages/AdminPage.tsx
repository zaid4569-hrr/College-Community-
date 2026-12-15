import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarPlus,
  Mail,
  Menu,
  RefreshCw,
  ShieldCheck,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { AdminQrScannerPanel } from '../components/admin/AdminQrScannerPanel';
import { BroadcastTab } from '../components/admin/BroadcastTab';
import { EventManagerTab } from '../components/admin/EventManagerTab';
import { MemberManagerTab } from '../components/admin/MemberManagerTab';
import { SecurityAuditTab } from '../components/admin/SecurityAuditTab';
import { useApp } from '../context/AppContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { dbService } from '../services/db';

type AdminTab = 'events' | 'members' | 'broadcast' | 'security' | 'scanner';

export function AdminPage() {
  const { events, registrations, users, broadcastLogs, refreshAll } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>('events');
  const [menuOpen, setMenuOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const handleSync = async () => {
    setSyncing(true);
    setSyncError(null);
    const res = await dbService.syncFromSupabase();
    if (!res.ok && res.error) {
      setSyncError(res.error);
    } else {
      setSyncError(dbService.getLastSupabaseError());
    }
    refreshAll();
    setSyncing(false);
  };

  useEffect(() => {
    void handleSync();
  }, []);

  return (
    <div className="mx-auto max-w-[1440px] lg:px-14 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          {/* 3-Line Control Vault Components Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle Control Vault components menu"
              aria-expanded={menuOpen}
              className="mt-1 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-[#0F172A] shadow-xs backdrop-blur-md transition hover:border-[#7C3AED] dark:border-white/15 dark:bg-[#120F1D]/85 dark:text-white"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 top-12 z-40 w-72 rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-2xl backdrop-blur-xl dark:border-white/15 dark:bg-[#120F1D]/95"
                >
                  <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#7C3AED] dark:text-[#C4B5FD]">
                    Vault Components
                  </p>
                  {[
                    {
                      id: 'events' as const,
                      label: 'Event & Hackathon Manager',
                      icon: CalendarPlus,
                    },
                    {
                      id: 'members' as const,
                      label: 'Community & Member Management',
                      icon: Users,
                    },
                    {
                      id: 'broadcast' as const,
                      label: 'Email & Announcement Broadcaster',
                      icon: Mail,
                    },
                    {
                      id: 'security' as const,
                      label: 'Registrations, Inbox & SOC Audit',
                      icon: Ticket,
                    },
                    {
                      id: 'scanner' as const,
                      label: 'QR Pass & Titan ID Scanner',
                      icon: ShieldCheck,
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id);
                          setMenuOpen(false);
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                          active
                            ? 'bg-[#7C3AED] text-white'
                            : 'text-[#0F172A] hover:bg-purple-50 dark:text-slate-100 dark:hover:bg-white/10'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7C3AED]/30 bg-[#7C3AED]/10 px-3 py-1 text-xs font-bold text-[#7C3AED] dark:text-[#C4B5FD]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Control Vault · RBAC Verified
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F172A]">
              Innovative Titans Command Center
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSync}
          disabled={syncing}
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] shadow-2xs transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
          {isSupabaseConfigured
            ? syncing
              ? 'Syncing Supabase...'
              : 'Refresh Live Supabase Data'
            : 'Local Mode (Supabase Env Missing)'}
        </button>
      </div>

      {/* Summary KPIs */}
      {syncError && (
        <div
          role="alert"
          className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
        >
          Supabase Sync Warning: {syncError}
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Active Events</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">{events.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Total Registrations</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">
            {registrations.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Registered Users</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">{users.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Broadcasts Sent</p>
          <p className="mt-1 text-2xl font-extrabold text-[#7C3AED]">
            {broadcastLogs.length}
          </p>
        </div>
      </div>

      {/* 3 Main Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('events')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
            activeTab === 'events'
              ? 'bg-[#0F172A] text-[#C4B5FD]'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <CalendarPlus className="h-4 w-4" />
          Event &amp; Hackathon Manager
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('members')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
            activeTab === 'members'
              ? 'bg-[#0F172A] text-[#C4B5FD]'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Users className="h-4 w-4" />
          Community &amp; Member Management
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('broadcast')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
            activeTab === 'broadcast'
              ? 'bg-[#0F172A] text-[#C4B5FD]'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Mail className="h-4 w-4" />
          Email &amp; Announcement Broadcaster
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
            activeTab === 'security'
              ? 'bg-[#0F172A] text-[#C4B5FD]'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Ticket className="h-4 w-4" />
          Registrations, Inbox &amp; Audit
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('scanner')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
            activeTab === 'scanner'
              ? 'bg-[#7C3AED] text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          QR Pass Scanner
        </button>
      </div>

      <div className="mt-6">
        {activeTab === 'events' && <EventManagerTab />}
        {activeTab === 'members' && <MemberManagerTab />}
        {activeTab === 'broadcast' && <BroadcastTab />}
        {activeTab === 'security' && <SecurityAuditTab />}
        {activeTab === 'scanner' && <AdminQrScannerPanel />}
      </div>
    </div>
  );
}
