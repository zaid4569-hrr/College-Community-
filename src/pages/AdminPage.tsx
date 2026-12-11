import { useState } from 'react';
import { CalendarPlus, Mail, ShieldCheck, Ticket, Users } from 'lucide-react';
import { BroadcastTab } from '../components/admin/BroadcastTab';
import { EventManagerTab } from '../components/admin/EventManagerTab';
import { MemberManagerTab } from '../components/admin/MemberManagerTab';
import { SecurityAuditTab } from '../components/admin/SecurityAuditTab';
import { useApp } from '../context/AppContext';

type AdminTab = 'events' | 'members' | 'broadcast' | 'security';

export function AdminPage() {
  const { events, registrations, users, broadcastLogs } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>('events');

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7C3AED]/30 bg-[#7C3AED]/10 px-3 py-1 text-xs font-bold text-[#7C3AED]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Control Center · RBAC Verified
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Innovative Titans Command Center
          </h1>
        </div>
      </div>

      {/* Summary KPIs */}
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
              ? 'bg-[#0F172A] text-[#A3E635]'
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
              ? 'bg-[#0F172A] text-[#A3E635]'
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
              ? 'bg-[#0F172A] text-[#A3E635]'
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
              ? 'bg-[#0F172A] text-[#A3E635]'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Ticket className="h-4 w-4" />
          Registrations, Inbox &amp; Audit
        </button>
      </div>

      <div className="mt-6">
        {activeTab === 'events' && <EventManagerTab />}
        {activeTab === 'members' && <MemberManagerTab />}
        {activeTab === 'broadcast' && <BroadcastTab />}
        {activeTab === 'security' && <SecurityAuditTab />}
      </div>
    </div>
  );
}
