import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Mail,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-react';
import { CountdownTimer } from '../components/CountdownTimer';
import { useApp } from '../context/AppContext';
import {
  checkRateLimit,
  eventRegistrationSchema,
  recordRateLimitAttempt,
} from '../lib/security';
import { dbService } from '../services/db';

const BRANCHES = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Telecommunication',
  'Artificial Intelligence & Data Science',
  'Mechanical Engineering',
  'Civil Engineering',
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export function EventDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { events, registrations, user, csrfToken, openAuthModal, refreshAll } = useApp();

  const event = events.find((e) => e.id === id);

  const [rulesOpen, setRulesOpen] = useState(true);
  const [judgingOpen, setJudgingOpen] = useState(false);

  // Registration Form State
  const [teamName, setTeamName] = useState('');
  const [teamMembersRaw, setTeamMembersRaw] = useState('');
  const [branch, setBranch] = useState(user?.branch || BRANCHES[0]);
  const [year, setYear] = useState(user?.year || YEARS[1]);
  const [enrollmentNo, setEnrollmentNo] = useState(user?.enrollmentNo || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [agreeRules, setAgreeRules] = useState(false);
  const [formError, setFormError] = useState('');
  const [justRegisteredCode, setJustRegisteredCode] = useState('');

  if (!event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-[#0F172A]">Event Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This event may have been removed or the link is invalid.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Link>
      </div>
    );
  }

  const eventRegs = registrations.filter((r) => r.eventId === event.id);
  const existingUserReg = user
    ? eventRegs.find((r) => r.userId === user.id)
    : undefined;
  const seatsLeft = Math.max(0, event.maxSeats - eventRegs.length);
  const isDeadlinePassed = new Date(event.registrationDeadline).getTime() <= Date.now();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!user) {
      openAuthModal('signin');
      return;
    }

    const rate = checkRateLimit('event_reg', 6, 60_000, 20_000);
    if (!rate.allowed) {
      setFormError(`Too many attempts. Wait ${rate.retryAfterSeconds}s and try again.`);
      return;
    }

    const parsed = eventRegistrationSchema.safeParse({
      teamName: event.isTeamEvent ? teamName : undefined,
      teamMembersRaw: event.isTeamEvent ? teamMembersRaw : undefined,
      branch,
      year,
      enrollmentNo,
      phone,
      agreeRules,
    });

    if (!parsed.success) {
      recordRateLimitAttempt('event_reg');
      setFormError(parsed.error.issues[0]?.message || 'Please check your registration details');
      return;
    }

    if (event.isTeamEvent && !teamName.trim()) {
      setFormError('Team Name is required for this team event.');
      return;
    }

    const parsedMembers = event.isTeamEvent
      ? [
          user.fullName,
          ...teamMembersRaw
            .split(',')
            .map((m) => m.trim())
            .filter(Boolean),
        ]
      : [user.fullName];

    if (event.isTeamEvent && parsedMembers.length > event.maxTeamSize) {
      setFormError(`Maximum ${event.maxTeamSize} team members allowed (including you).`);
      return;
    }

    try {
      const created = dbService.createRegistration(
        {
          eventId: event.id,
          userId: user.id,
          userEmail: user.email,
          userName: user.fullName,
          teamName: event.isTeamEvent ? teamName.trim() : undefined,
          teamMembers: parsedMembers,
          branch: parsed.data.branch,
          year: parsed.data.year,
          enrollmentNo: parsed.data.enrollmentNo,
          phone: parsed.data.phone,
        },
        csrfToken
      );
      setJustRegisteredCode(created.registrationCode);
      refreshAll();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] lg:px-14 px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/#events"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#0F172A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all SRPCE events
      </Link>

      {/* Hero Banner */}
      <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <div className="relative h-64 sm:h-80">
          <img
            src={event.bannerUrl}
            alt={event.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/30 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#7C3AED] px-3 py-1 text-xs font-extrabold text-white">
                {event.category}
              </span>
              <span className="rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
                {event.mode}
              </span>
              <CountdownTimer deadlineIso={event.registrationDeadline} />
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl">
              {event.title}
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm text-slate-200 sm:text-base">
              {event.tagline}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content + Registration Sidebar */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Details, Schedule, Rules */}
        <div className="space-y-6 lg:col-span-7">
          {/* Quick Meta Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Date &amp; Time
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Calendar className="h-4 w-4 text-[#7C3AED]" />
                {new Date(event.date).toLocaleString('en-IN', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Venue (srpce.ac.in)
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <MapPin className="h-4 w-4 text-[#7C3AED]" />
                {event.venue}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Prize Pool &amp; Perks
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Award className="h-4 w-4 text-[#7C3AED]" />
                {event.prizePool}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Organizer Contact
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Mail className="h-4 w-4 text-[#7C3AED]" />
                {event.organizerContact}
              </p>
            </div>
          </div>

          {/* Overview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-extrabold text-[#0F172A]">About This Event</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
              {event.description}
            </p>
            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs text-slate-700">
              <span className="font-bold text-[#0F172A]">Eligibility: </span>
              {event.eligibility}
            </div>
          </div>

          {/* Schedule Timeline */}
          {event.schedule.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-extrabold text-[#0F172A]">Schedule Timeline</h2>
              <ol className="mt-4 space-y-4 border-l-2 border-slate-200 pl-5">
                {event.schedule.map((item, idx) => (
                  <li key={idx} className="relative">
                    <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-[#0F172A] bg-[#7C3AED]" />
                    <p className="text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                      {item.time}
                    </p>
                    <p className="text-sm font-bold text-[#0F172A]">{item.title}</p>
                    <p className="text-xs text-slate-600">{item.description}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Rules & Guidelines Accordion */}
          <div className="rounded-2xl border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setRulesOpen((v) => !v)}
              aria-expanded={rulesOpen}
              className="flex w-full items-center justify-between p-6 text-left"
            >
              <span className="text-lg font-extrabold text-[#0F172A]">
                Rules &amp; Guidelines ({event.rules.length})
              </span>
              {rulesOpen ? (
                <ChevronUp className="h-5 w-5 text-slate-500" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-500" />
              )}
            </button>
            {rulesOpen && (
              <div className="border-t border-slate-100 px-6 pb-6 pt-4">
                <ul className="space-y-2.5 text-sm text-slate-700">
                  {event.rules.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-[10px] font-bold text-[#C4B5FD]">
                        {idx + 1}
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Judging Criteria Accordion */}
          {event.judgingCriteria.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setJudgingOpen((v) => !v)}
                aria-expanded={judgingOpen}
                className="flex w-full items-center justify-between p-6 text-left"
              >
                <span className="text-lg font-extrabold text-[#0F172A]">
                  Judging Criteria &amp; Code of Conduct
                </span>
                {judgingOpen ? (
                  <ChevronUp className="h-5 w-5 text-slate-500" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-slate-500" />
                )}
              </button>
              {judgingOpen && (
                <div className="border-t border-slate-100 px-6 pb-6 pt-4 space-y-2 text-sm text-slate-700">
                  {event.judgingCriteria.map((c, idx) => (
                    <p key={idx} className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-[#7C3AED]" />
                      {c}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Registration Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Entry Fee
                </p>
                <p className="text-2xl font-extrabold text-[#0F172A]">
                  {event.price === 0
                    ? 'FREE'
                    : user?.membershipTier === 'pro'
                      ? '₹0 (Titan Pro)'
                      : `₹${event.price}`}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Availability
                </p>
                <p className="text-sm font-bold text-[#0F172A]">
                  {seatsLeft} / {event.maxSeats} seats left
                </p>
              </div>
            </div>

            {existingUserReg || justRegisteredCode ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <h3 className="mt-3 text-lg font-extrabold text-[#0F172A]">
                  Registration Confirmed!
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  Pass ID:{' '}
                  <span className="font-mono font-bold text-[#0F172A]">
                    {existingUserReg?.registrationCode || justRegisteredCode}
                  </span>
                </p>
                <Link
                  to="/dashboard"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] py-2.5 text-sm font-bold text-white hover:bg-slate-800"
                >
                  <Ticket className="h-4 w-4 text-[#C4B5FD]" />
                  Open Official Confirmation Pass
                </Link>
              </div>
            ) : isDeadlinePassed ? (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center text-sm font-semibold text-slate-600">
                Registration deadline has passed for this event.
              </div>
            ) : seatsLeft === 0 ? (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-center text-sm font-semibold text-red-700">
                All seats are currently filled.
              </div>
            ) : !user ? (
              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                  Sign in with your SRPCE account to unlock one-click / team registration and
                  generate your QR confirmation pass.
                </div>
                <button
                  type="button"
                  onClick={() => openAuthModal('signin')}
                  className="w-full rounded-full bg-[#0F172A] py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                >
                  Sign In to Register
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
                  >
                    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                {event.isTeamEvent && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Team Name ({event.minTeamSize}–{event.maxTeamSize} members)
                      </label>
                      <input
                        type="text"
                        required
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        placeholder="e.g. ByteBuilders SRPCE"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Other Team Members (comma separated)
                      </label>
                      <input
                        type="text"
                        value={teamMembersRaw}
                        onChange={(e) => setTeamMembersRaw(e.target.value)}
                        placeholder="e.g. Riya Joshi, Pranav Shinde"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
                      />
                    </div>
                  </>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Branch
                    </label>
                    <select
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium focus:border-[#7C3AED] focus:outline-none"
                    >
                      {BRANCHES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Year
                    </label>
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium focus:border-[#7C3AED] focus:outline-none"
                    >
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Enrollment / Roll No.
                    </label>
                    <input
                      type="text"
                      required
                      value={enrollmentNo}
                      onChange={(e) => setEnrollmentNo(e.target.value)}
                      placeholder="SRPCE24CSE042"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2 pt-1 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreeRules}
                    onChange={(e) => setAgreeRules(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#0F172A]"
                  />
                  <span>
                    I agree to the event rules and SRPCE Innovative Titans Code of Conduct.
                  </span>
                </label>

                <button
                  type="submit"
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] py-3 text-sm font-bold text-white transition hover:bg-[#7C3AED]"
                >
                  <Users className="h-4 w-4 text-[#C4B5FD]" />
                  Confirm Registration
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
