import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BadgeCheck,
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  MapPin,
  Printer,
  QrCode,
  Sparkles,
  Ticket,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { MembershipCheckoutModal } from '../components/MembershipCheckoutModal';
import { QrCodeCanvas } from '../components/QrCodeCanvas';
import { useApp } from '../context/AppContext';
import {
  downloadEventRuleBookPdf,
  downloadRuleBookPdf,
  RULEBOOK_SECTIONS,
} from '../lib/rulebookPdf';
import { getCsrfToken, sanitizeStrictInput } from '../lib/security';
import { dbService } from '../services/db';
import type { CampusEvent, EventRegistration } from '../types';

type DashboardTab = 'overview' | 'profile' | 'teams' | 'receipts' | 'rulebook';

const BRANCHES = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Telecommunication',
  'Artificial Intelligence & Data Science',
  'Mechanical Engineering',
  'Civil Engineering',
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export function DashboardPage() {
  const { user, events, registrations, refreshAll } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab') as DashboardTab | null;
  const [activeTab, setActiveTab] = useState<DashboardTab>(tabParam || 'overview');

  const [selectedPass, setSelectedPass] = useState<{
    reg: EventRegistration;
    event: CampusEvent;
  } | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // Edit Profile State
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [branch, setBranch] = useState(user?.branch || BRANCHES[0]);
  const [year, setYear] = useState(user?.year || YEARS[1]);
  const [phone, setPhone] = useState(user?.phone || '');
  const [emailOptOut, setEmailOptOut] = useState(Boolean(user?.emailOptOut));
  const [profileSaved, setProfileSaved] = useState('');

  useEffect(() => {
    if (tabParam && ['overview', 'profile', 'teams', 'receipts', 'rulebook'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setBranch(user.branch);
      setYear(user.year);
      setPhone(user.phone);
      setEmailOptOut(Boolean(user.emailOptOut));
    }
  }, [user]);

  if (!user) return null;

  const myRegs = registrations.filter((r) => r.userId === user.id);

  const switchTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'overview' ? {} : { tab });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaved('');
    const updated = {
      ...user,
      fullName: sanitizeStrictInput(fullName) || user.fullName,
      branch: sanitizeStrictInput(branch) || user.branch,
      year: sanitizeStrictInput(year) || user.year,
      phone: sanitizeStrictInput(phone) || user.phone,
      emailOptOut,
    };
    dbService.upsertUser(updated, getCsrfToken());
    refreshAll();
    setProfileSaved('Profile & communication preferences updated successfully.');
  };

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: user,
      registrations: myRegs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `innovative-titans-${user.titanId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1440px] lg:px-14 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl dark:text-white">
            My Titan Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Manage your profile, team members, official receipts, QR passes &amp; rule book.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={downloadRuleBookPdf}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] shadow-2xs transition hover:border-[#7C3AED] dark:border-white/15 dark:bg-white/10 dark:text-white"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#7C3AED]" />
            Rule Book (.pdf)
          </button>

          {user.membershipTier === 'free' && (
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="btn-animated inline-flex items-center gap-2 rounded-full bg-[#7C3AED] px-5 py-2 text-xs font-bold text-white shadow-[0_4px_16px_rgba(124,58,237,0.35)] transition hover:bg-[#6D28D9]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#A3E635]" />
              Upgrade to Titan Pro (₹199/yr)
            </button>
          )}
        </div>
      </div>

      {/* Single-Row Functional Dashboard Navigation */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto rounded-2xl border border-slate-200/90 bg-white/90 p-1.5 shadow-xs backdrop-blur-md dark:border-white/15 dark:bg-[#111624]/90">
        {[
          { id: 'overview', label: 'Overview & QR Pass', icon: QrCode },
          { id: 'profile', label: 'Edit Profile', icon: UserCog },
          { id: 'teams', label: `Teams & Receipts (${myRegs.length})`, icon: Users },
          { id: 'rulebook', label: 'Rule Book (.pdf)', icon: BookOpen },
        ].map((tab) => {
          const Icon = tab.icon;
          const active =
            activeTab === tab.id || (tab.id === 'teams' && activeTab === 'receipts');
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id as DashboardTab)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-[#7C3AED] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-purple-50 hover:text-[#7C3AED] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & QR PASS */}
      {activeTab === 'overview' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Digital Membership Pass */}
          <div id="titan-pass-card" className="lg:col-span-5">
            <div className="print-only-card relative overflow-hidden rounded-3xl border border-[#0F172A] bg-[#0F172A] p-6 text-white shadow-lg">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#A3E635]">
                    INNOVATIVE TITANS · SRPCE
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold">{user.fullName}</h2>
                  <p className="text-xs text-slate-300">{user.email}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase ${
                    user.membershipTier === 'pro'
                      ? 'bg-[#7C3AED] text-white'
                      : 'bg-white/15 text-white'
                  }`}
                >
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {user.membershipTier === 'pro' ? 'Titan Pro' : 'Free Tier'}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-white/15 bg-white/5 p-4 text-xs">
                <div>
                  <p className="text-slate-400">Titan ID</p>
                  <p className="mt-0.5 font-mono font-bold text-[#C4B5FD]">
                    {user.titanId}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Mobile</p>
                  <p className="mt-0.5 font-mono font-bold text-white">
                    {user.phone || 'Not set'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Branch</p>
                  <p className="mt-0.5 font-semibold text-white truncate">{user.branch}</p>
                </div>
                <div>
                  <p className="text-slate-400">Academic Year</p>
                  <p className="mt-0.5 font-semibold text-white">{user.year}</p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-2xl bg-white p-4 text-[#0F172A]">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Campus Check-In QR
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-700">
                    Scan at SRPCE Auditorium or Lab desks
                  </p>
                  <p className="mt-1 font-mono text-[11px] font-bold text-[#7C3AED]">
                    {user.titanId}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-1">
                  <QrCodeCanvas
                    value={`TITAN:${user.titanId}|${user.email}|${user.membershipTier}`}
                    size={80}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* My Registered Events */}
          <div id="registered-events-panel" className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="text-lg font-extrabold text-[#0F172A]">
                  My Registered Events ({myRegs.length})
                </h2>
                <Link
                  to="/events"
                  className="text-xs font-bold text-[#7C3AED] hover:underline"
                >
                  Explore More Events →
                </Link>
              </div>

              {myRegs.length === 0 ? (
                <div className="py-12 text-center">
                  <Ticket className="mx-auto h-10 w-10 text-slate-300" />
                  <p className="mt-3 text-sm font-bold text-[#0F172A]">
                    No event registrations yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Register for upcoming SRPCE hackathons and workshops to get your pass.
                  </p>
                  <Link
                    to="/events"
                    className="mt-4 inline-block rounded-full bg-[#7C3AED] px-5 py-2 text-xs font-bold text-white"
                  >
                    Browse Events
                  </Link>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {myRegs.map((reg) => {
                    const evt = events.find((e) => e.id === reg.eventId);
                    if (!evt) return null;
                    return (
                      <div
                        key={reg.id}
                        className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between hover:border-[#7C3AED]/40 transition"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                              {reg.status}
                            </span>
                            <span className="font-mono text-xs font-bold text-slate-600">
                              {reg.registrationCode}
                            </span>
                          </div>
                          <h3 className="text-base font-extrabold text-[#0F172A]">
                            {evt.title}
                          </h3>
                          <p className="flex items-center gap-1.5 text-xs text-slate-600">
                            <Calendar className="h-3.5 w-3.5 text-[#7C3AED]" />
                            {new Date(evt.date).toLocaleString('en-IN', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}
                            <span>·</span>
                            <MapPin className="h-3.5 w-3.5 text-[#7C3AED]" />
                            {evt.venue}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => downloadEventRuleBookPdf(evt)}
                            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#7C3AED]/30 bg-purple-50/70 px-3.5 py-2 text-xs font-bold text-[#7C3AED] transition hover:bg-[#7C3AED]/15 dark:bg-white/10 dark:text-[#C4B5FD]"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            Rule Book (.pdf)
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedPass({ reg, event: evt })}
                            className="btn-animated inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white hover:bg-[#6D28D9]"
                          >
                            <Ticket className="h-3.5 w-3.5 text-[#A3E635]" />
                            QR Pass &amp; Receipt
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EDIT PROFILE */}
      {activeTab === 'profile' && (
        <div className="mt-6 max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-extrabold text-[#0F172A]">Edit Your Profile</h2>
          <p className="mt-1 text-xs text-slate-500">
            Keep your SRPCE details updated for hackathon certificates and QR passes.
          </p>

          {profileSaved && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              {profileSaved}
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-animated w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Mobile Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+919876543210"
                className="input-animated w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Branch
              </label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="input-animated w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Academic Year
              </label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="input-animated w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={emailOptOut}
                  onChange={(e) => setEmailOptOut(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#7C3AED]"
                />
                <span>
                  Unsubscribe from community broadcast emails (you will still receive critical QR pass receipts).
                </span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
              <button
                type="submit"
                className="btn-animated rounded-full bg-[#7C3AED] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#6D28D9]"
              >
                Save Profile Changes
              </button>
              <button
                type="button"
                onClick={handleExportData}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-[#0F172A] hover:border-[#7C3AED]"
              >
                <Download className="h-3.5 w-3.5 text-[#7C3AED]" />
                Export My Data (.json)
              </button>
              <Link
                to="/contact"
                className="text-xs font-bold text-red-600 hover:underline"
              >
                Request Account Deletion →
              </Link>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: TEAM MEMBERS & RECEIPTS */}
      {(activeTab === 'teams' || activeTab === 'receipts') && (
        <div className="mt-6 space-y-4">
          {myRegs.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <FileText className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm font-bold text-[#0F172A]">
                No team registrations or receipts yet
              </p>
              <Link
                to="/events"
                className="mt-4 inline-block rounded-full bg-[#7C3AED] px-5 py-2 text-xs font-bold text-white"
              >
                Register for an Event
              </Link>
            </div>
          ) : (
            myRegs.map((reg) => {
              const evt = events.find((e) => e.id === reg.eventId);
              if (!evt) return null;
              return (
                <div
                  key={reg.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#7C3AED]">
                        RECEIPT #{reg.registrationCode}
                      </span>
                      <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]">
                        {evt.title}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Registered on{' '}
                        {new Date(reg.registeredAt).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
                        {evt.price === 0 || user.membershipTier === 'pro'
                          ? 'PAID / FREE PASS'
                          : `PAID ₹${evt.price}`}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
                    <div>
                      <p className="text-slate-500">Team Name</p>
                      <p className="mt-0.5 font-bold text-[#0F172A]">
                        {reg.teamName || 'Solo Entry'}
                      </p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-slate-500">Team Members</p>
                      <p className="mt-0.5 font-semibold text-[#0F172A]">
                        {reg.teamMembers.length > 0
                          ? reg.teamMembers.join(', ')
                          : reg.userName}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPass({ reg, event: evt })}
                      className="btn-animated inline-flex items-center gap-1.5 rounded-full bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      Open QR Pass &amp; Print Receipt
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 4: RULE BOOK (.PDF) — Specific to Registered Events */}
      {activeTab === 'rulebook' && (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#0F172A]">
                  My Event Rule Books (.pdf)
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Only rulebooks for your registered events are unlocked here.
                </p>
              </div>
              <button
                type="button"
                onClick={downloadRuleBookPdf}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] hover:border-[#7C3AED]"
              >
                <Download className="h-3.5 w-3.5 text-[#7C3AED]" />
                General Code of Conduct (.pdf)
              </button>
            </div>

            {myRegs.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                Register for an event to unlock its official rulebook PDF.
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {myRegs.map((reg) => {
                  const evt = events.find((e) => e.id === reg.eventId);
                  if (!evt) return null;
                  return (
                    <div
                      key={reg.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED]">
                          {evt.category}
                        </span>
                        <h3 className="mt-1 text-sm font-extrabold text-[#0F172A]">
                          {evt.title}
                        </h3>
                        <ul className="mt-2 space-y-1 text-xs text-slate-600">
                          {evt.rules.slice(0, 3).map((r) => (
                            <li key={r}>• {r}</li>
                          ))}
                        </ul>
                      </div>
                      <button
                        type="button"
                        onClick={() => downloadEventRuleBookPdf(evt)}
                        className="btn-animated mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white"
                      >
                        <Download className="h-3.5 w-3.5 text-[#A3E635]" />
                        Download {evt.category} Rule Book (.pdf)
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-sm font-extrabold text-[#0F172A]">
              Community Guidelines Summary
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {RULEBOOK_SECTIONS.map((sec) => (
                <div
                  key={sec.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <h4 className="text-sm font-extrabold text-[#7C3AED]">{sec.title}</h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                    {sec.points.map((p) => (
                      <li key={p}>• {p}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Official Registration Confirmation Pass & Receipt Modal (Portaled above all circles/sidebars) */}
      {selectedPass &&
        createPortal(
          <div
            className="fixed inset-0 z-[95] flex items-center justify-center bg-[#0F172A]/75 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pass-modal-title"
          >
            <div className="print-only-card relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#111624] dark:text-white">
              <button
                type="button"
                onClick={() => setSelectedPass(null)}
                aria-label="Close confirmation pass"
                className="no-print absolute right-4 top-4 rounded-full p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-4 dark:border-white/20">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#7C3AED] dark:text-[#A3E635]">
                    OFFICIAL REGISTRATION PASS &amp; RECEIPT · SRPCE
                  </p>
                  <h3 id="pass-modal-title" className="mt-1 text-xl font-extrabold text-[#0F172A] dark:text-white">
                    {selectedPass.event.title}
                  </h3>
                </div>
                <span className="rounded-full bg-[#7C3AED] px-3 py-1 text-xs font-extrabold text-white">
                  CONFIRMED
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Registration ID</p>
                  <p className="mt-0.5 font-mono font-bold text-[#0F172A] dark:text-white">
                    {selectedPass.reg.registrationCode}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Registered At</p>
                  <p className="mt-0.5 font-semibold text-[#0F172A] dark:text-white">
                    {new Date(selectedPass.reg.registeredAt).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Event Date &amp; Time</p>
                  <p className="mt-0.5 font-semibold text-[#0F172A] dark:text-white">
                    {new Date(selectedPass.event.date).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Venue</p>
                  <p className="mt-0.5 font-semibold text-[#0F172A] dark:text-white">
                    {selectedPass.event.venue}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Participant</p>
                  <p className="mt-0.5 font-bold text-[#0F172A] dark:text-white">
                    {selectedPass.reg.userName}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Fee Status</p>
                  <p className="mt-0.5 font-bold text-emerald-600 dark:text-[#A3E635]">
                    {selectedPass.event.price === 0 || user.membershipTier === 'pro'
                      ? 'FREE / TITAN PRO'
                      : `₹${selectedPass.event.price} PAID`}
                  </p>
                </div>
              </div>

              {selectedPass.reg.teamName && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-white/10 dark:bg-white/5">
                  <p className="flex items-center gap-1.5 font-bold text-[#0F172A] dark:text-white">
                    <Users className="h-3.5 w-3.5 text-[#7C3AED]" />
                    Team: {selectedPass.reg.teamName}
                  </p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">
                    Members: {selectedPass.reg.teamMembers.join(', ')}
                  </p>
                </div>
              )}

              <div className="mt-5 flex items-center justify-between rounded-2xl border border-slate-200 bg-[#FAFAFA] p-4 dark:border-white/10 dark:bg-white/5">
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  <p className="font-bold text-[#0F172A] dark:text-white">Gate Entry QR Verification</p>
                  <p className="mt-0.5">Scan at SRPCE desk to verify authenticity.</p>
                </div>
                <QrCodeCanvas
                  value={`PASS:${selectedPass.reg.registrationCode}|${selectedPass.event.id}|${user.titanId}|${selectedPass.reg.userEmail}`}
                  size={84}
                />
              </div>

              <div className="no-print mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-animated inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#7C3AED] py-2.5 text-sm font-bold text-white hover:bg-[#6D28D9]"
                >
                  <Printer className="h-4 w-4 text-[#A3E635]" />
                  Print / Save PDF Receipt
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      <MembershipCheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}
