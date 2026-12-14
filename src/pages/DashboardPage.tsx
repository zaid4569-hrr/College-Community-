import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import {
  BadgeCheck,
  Calendar,
  MapPin,
  Menu,
  Printer,
  QrCode,
  Sparkles,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { MembershipCheckoutModal } from '../components/MembershipCheckoutModal';
import { useApp } from '../context/AppContext';
import type { CampusEvent, EventRegistration } from '../types';

export function DashboardPage() {
  const { user, events, registrations } = useApp();
  const [selectedPass, setSelectedPass] = useState<{
    reg: EventRegistration;
    event: CampusEvent;
  } | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  if (!user) return null;

  const myRegs = registrations.filter((r) => r.userId === user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          {/* 3-Line Dashboard Component Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle Dashboard components menu"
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
                  className="absolute left-0 top-12 z-40 w-64 rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-2xl backdrop-blur-xl dark:border-white/15 dark:bg-[#120F1D]/95"
                >
                  <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#7C3AED] dark:text-[#C4B5FD]">
                    Dashboard Components
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      document
                        .getElementById('titan-pass-card')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-[#0F172A] hover:bg-purple-50 dark:text-slate-100 dark:hover:bg-white/10"
                  >
                    <QrCode className="h-4 w-4 text-[#7C3AED]" />
                    Digital Titan ID Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      document
                        .getElementById('registered-events-panel')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-[#0F172A] hover:bg-purple-50 dark:text-slate-100 dark:hover:bg-white/10"
                  >
                    <Ticket className="h-4 w-4 text-[#7C3AED]" />
                    My Registered Events ({myRegs.length})
                  </button>
                  <Link
                    to="/events"
                    onClick={() => setMenuOpen(false)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-[#0F172A] hover:bg-purple-50 dark:text-slate-100 dark:hover:bg-white/10"
                  >
                    <Calendar className="h-4 w-4 text-[#7C3AED]" />
                    Explore Upcoming Events
                  </Link>
                  {user.membershipTier === 'free' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setCheckoutOpen(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-[#7C3AED] hover:bg-purple-50 dark:text-[#C4B5FD] dark:hover:bg-white/10"
                    >
                      <Sparkles className="h-4 w-4" />
                      Upgrade to Titan Pro+
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#0F172A]">
              My Titan Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage your SRPCE digital membership pass and official event tickets.
            </p>
          </div>
        </div>

        {user.membershipTier === 'free' && (
          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-5 py-2.5 text-sm font-bold text-[#C4B5FD] transition hover:bg-slate-800"
          >
            <Sparkles className="h-4 w-4" />
            Upgrade to Titan Pro (₹199/yr)
          </button>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Digital Membership Pass */}
        <div id="titan-pass-card" className="lg:col-span-5">
          <div className="print-only-card relative overflow-hidden rounded-3xl border border-[#0F172A] bg-[#0F172A] p-6 text-white shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#C4B5FD]">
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

            <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-white/15 bg-white/5 p-4 text-xs">
              <div>
                <p className="text-slate-400">Titan ID</p>
                <p className="mt-0.5 font-mono font-bold text-[#C4B5FD]">
                  {user.titanId}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Enrollment No.</p>
                <p className="mt-0.5 font-mono font-bold text-white">
                  {user.enrollmentNo}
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

            <div className="mt-6 flex items-center justify-between rounded-2xl bg-white p-4 text-[#0F172A]">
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
              <div className="rounded-xl border border-slate-200 bg-white p-2">
                <QRCodeSVG
                  value={`TITAN:${user.titanId}|${user.email}|${user.membershipTier}`}
                  size={76}
                  level="M"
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
                to="/#events"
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
                  to="/#events"
                  className="mt-4 inline-block rounded-full bg-[#0F172A] px-5 py-2 text-xs font-bold text-white"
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
                      className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between hover:border-[#0F172A]/40 transition"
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

                      <button
                        type="button"
                        onClick={() => setSelectedPass({ reg, event: evt })}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-bold text-white hover:bg-[#7C3AED]"
                      >
                        <Ticket className="h-3.5 w-3.5 text-[#C4B5FD]" />
                        View Confirmation Pass
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Official Registration Confirmation Pass Modal */}
      {selectedPass && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pass-modal-title"
        >
          <div className="print-only-card relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedPass(null)}
              aria-label="Close confirmation pass"
              className="no-print absolute right-4 top-4 rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#7C3AED]">
                  OFFICIAL REGISTRATION PASS · SRPCE
                </p>
                <h3 id="pass-modal-title" className="mt-1 text-xl font-extrabold text-[#0F172A]">
                  {selectedPass.event.title}
                </h3>
              </div>
              <span className="rounded-full bg-[#7C3AED] px-3 py-1 text-xs font-extrabold text-white">
                CONFIRMED
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-slate-500">Registration ID</p>
                <p className="mt-0.5 font-mono font-bold text-[#0F172A]">
                  {selectedPass.reg.registrationCode}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Registered At</p>
                <p className="mt-0.5 font-semibold text-[#0F172A]">
                  {new Date(selectedPass.reg.registeredAt).toLocaleString('en-IN', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Event Date &amp; Time</p>
                <p className="mt-0.5 font-semibold text-[#0F172A]">
                  {new Date(selectedPass.event.date).toLocaleString('en-IN', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Venue</p>
                <p className="mt-0.5 font-semibold text-[#0F172A]">
                  {selectedPass.event.venue}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Participant</p>
                <p className="mt-0.5 font-bold text-[#0F172A]">
                  {selectedPass.reg.userName} ({selectedPass.reg.enrollmentNo})
                </p>
              </div>
              <div>
                <p className="text-slate-500">Branch &amp; Year</p>
                <p className="mt-0.5 font-semibold text-[#0F172A]">
                  {selectedPass.reg.year} · {selectedPass.reg.branch}
                </p>
              </div>
            </div>

            {selectedPass.reg.teamName && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                <p className="flex items-center gap-1.5 font-bold text-[#0F172A]">
                  <Users className="h-3.5 w-3.5 text-[#7C3AED]" />
                  Team: {selectedPass.reg.teamName}
                </p>
                <p className="mt-1 text-slate-600">
                  Members: {selectedPass.reg.teamMembers.join(', ')}
                </p>
              </div>
            )}

            <div className="mt-5 flex items-center justify-between rounded-2xl border border-slate-200 bg-[#FAFAFA] p-4">
              <div className="text-xs text-slate-600">
                <p className="font-bold text-[#0F172A]">Gate Entry Verification</p>
                <p className="mt-0.5">Present this QR pass at SRPCE registration desk.</p>
              </div>
              <QRCodeSVG
                value={`PASS:${selectedPass.reg.registrationCode}|${selectedPass.event.id}|${selectedPass.reg.enrollmentNo}`}
                size={72}
              />
            </div>

            <div className="no-print mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0F172A] py-2.5 text-sm font-bold text-white hover:bg-slate-800"
              >
                <Printer className="h-4 w-4 text-[#C4B5FD]" />
                Print / Save PDF Pass
              </button>
            </div>
          </div>
        </div>
      )}

      <MembershipCheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}
