import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { broadcastSchema } from '../../lib/security';
import { dbService } from '../../services/db';
import type { BroadcastAudience } from '../../types';

const TEMPLATES = [
  {
    label: 'Event Reminder',
    subject: 'Reminder: Reporting Time & Check-In Guidelines · SRPCE',
    body: 'Hello Titans!\n\nThis is a friendly reminder to arrive 20 minutes before kickoff with your SRPCE Student ID and Digital Titan QR Pass.\n\nSee you at the venue!\n— Team Innovative Titans (srpce.ac.in)',
  },
  {
    label: 'Hackathon Rule Update',
    subject: 'Important Rule Update: TitanHack 2026 Submission Freeze',
    body: 'Hi Builders,\n\nPlease note that all GitHub repositories and 3-minute demo decks must be submitted 30 minutes prior to the final judging round. AI coding assistants are permitted with proper attribution.\n\nHappy hacking!\n— Core Tech Wing, SRPCE',
  },
  {
    label: 'Registration Confirmation',
    subject: 'Your Seat is Confirmed! Download Your Official Pass',
    body: 'Congratulations!\n\nYour registration with Innovative Titans (SRPCE) is confirmed. Visit your My Dashboard page to view and print your QR Confirmation Pass.\n\nRegards,\nInnovative Titans Admin',
  },
];

export function BroadcastTab() {
  const { user, users, events, registrations, broadcastLogs, csrfToken, refreshAll } =
    useApp();

  const [audience, setAudience] = useState<BroadcastAudience>('all');
  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id || '');
  const [selectedUserEmails, setSelectedUserEmails] = useState<string[]>([]);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [sentBanner, setSentBanner] = useState('');

  const subscribedUsers = useMemo(
    () => users.filter((u) => !u.emailOptOut),
    [users]
  );

  const recipientEmails = useMemo(() => {
    if (audience === 'all') {
      return Array.from(new Set(subscribedUsers.map((u) => u.email)));
    }
    if (audience === 'pro') {
      return Array.from(
        new Set(subscribedUsers.filter((u) => u.membershipTier === 'pro').map((u) => u.email))
      );
    }
    if (audience === 'selected') {
      return Array.from(new Set(selectedUserEmails));
    }
    const optedOutSet = new Set(
      users.filter((u) => u.emailOptOut).map((u) => u.email.toLowerCase())
    );
    return Array.from(
      new Set(
        registrations
          .filter(
            (r) =>
              r.eventId === selectedEventId &&
              !optedOutSet.has(r.userEmail.toLowerCase())
          )
          .map((r) => r.userEmail)
      )
    );
  }, [audience, selectedEventId, selectedUserEmails, subscribedUsers, users, registrations]);

  const toggleUserEmail = (email: string) => {
    setSelectedUserEmails((prev) =>
      prev.includes(email) ? prev.filter((e) => e !== email) : [...prev, email]
    );
  };

  const applyTemplate = (tpl: (typeof TEMPLATES)[number]) => {
    setSubject(tpl.subject);
    setBody(tpl.body);
    setError('');
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSentBanner('');

    if (recipientEmails.length === 0) {
      setError('Select at least one recipient for the broadcast.');
      return;
    }

    const parsed = broadcastSchema.safeParse({
      audience,
      eventId: audience === 'event' ? selectedEventId : undefined,
      subject,
      body,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Check subject and message body');
      return;
    }

    const evtObj =
      audience === 'event'
        ? events.find((ev) => ev.id === selectedEventId)
        : undefined;

    dbService.sendBroadcast(
      {
        subject: parsed.data.subject,
        body: parsed.data.body,
        audience: parsed.data.audience,
        eventId: evtObj?.id,
        eventTitle: evtObj?.title,
        recipientEmails,
        recipientCount: recipientEmails.length,
        sentBy: `${user?.fullName || 'Admin'} (${user?.email || 'kingzaid4569@gmail.com'})`,
      },
      csrfToken
    );

    dbService.addAuditLog({
      action: 'ADMIN_EMAIL_BROADCAST',
      actor: user?.email || 'kingzaid4569@gmail.com',
      details: `Dispatched broadcast "${parsed.data.subject}" to ${recipientEmails.length} user(s)`,
      severity: 'security',
    });

    refreshAll();
    setSentBanner(
      `Broadcast logged for ${recipientEmails.length} recipient(s). Use "Open in Email Client (BCC)" for zero-cost Gmail/SMTP delivery or connect Resend.`
    );
  };

  const mailtoHref = `mailto:?bcc=${encodeURIComponent(
    recipientEmails.join(',')
  )}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0F172A]">
              <Mail className="h-5 w-5 text-[#7C3AED]" />
              Direct Email &amp; Announcement Broadcaster
            </h2>
            <p className="text-xs text-slate-500">
              Email all users, Titan Pro+ members, event registrants, or hand-picked
              individuals.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#7C3AED] hover:text-[#7C3AED]"
              >
                <Sparkles className="h-3 w-3" />
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
          >
            <ShieldAlert className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
        {sentBanner && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {sentBanner}
          </div>
        )}

        <form onSubmit={handleSend} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Target Audience
              </label>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as BroadcastAudience)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-[#7C3AED] focus:outline-none"
              >
                <option value="all">All Registered Users</option>
                <option value="selected">Selected Specific Users</option>
                <option value="pro">Paid Members Only (Titan Pro+)</option>
                <option value="event">Registrants of a Specific Event</option>
              </select>
            </div>

            {audience === 'event' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Select Event
                </label>
                <select
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-[#7C3AED] focus:outline-none"
                >
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Multi-select User Picker when 'selected' is chosen */}
          {audience === 'selected' && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="mb-2 text-xs font-bold text-[#0F172A]">
                Pick Users to Email ({selectedUserEmails.length} selected)
              </p>
              <div className="grid max-h-44 grid-cols-1 gap-1.5 overflow-y-auto sm:grid-cols-2">
                {users.map((u) => (
                  <label
                    key={u.id}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    <input
                      type="checkbox"
                      checked={selectedUserEmails.includes(u.email)}
                      onChange={() => toggleUserEmail(u.email)}
                      className="h-4 w-4 accent-[#0F172A]"
                    />
                    <span className="truncate font-semibold text-[#0F172A]">
                      {u.fullName}
                    </span>
                    <span className="truncate font-mono text-[11px] text-slate-500">
                      ({u.email})
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Recipient Email Preview */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs font-bold text-[#0F172A]">
              Recipient Preview ({recipientEmails.length})
            </p>
            {recipientEmails.length === 0 ? (
              <p className="mt-1 text-xs text-slate-500">
                No recipients selected yet.
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {recipientEmails.map((em) => (
                  <span
                    key={em}
                    className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[11px] text-slate-700"
                  >
                    {em}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email Subject
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. TitanHack 2026 Check-in & Venue Details"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Message Body
            </label>
            <textarea
              rows={5}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your announcement or use a quick template above..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            {recipientEmails.length > 0 && subject && body && (
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-[#0F172A] hover:bg-slate-50"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#7C3AED]" />
                Open in Email Client (Free BCC)
              </a>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-6 py-3 text-sm font-bold text-[#C4B5FD] transition hover:bg-slate-800"
            >
              <Send className="h-4 w-4" />
              Send &amp; Log Broadcast ({recipientEmails.length})
            </button>
          </div>
        </form>
      </div>

      {/* Sent Broadcast History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="text-lg font-extrabold text-[#0F172A]">
          Sent Broadcast History ({broadcastLogs.length})
        </h3>
        <div className="mt-4 space-y-3">
          {broadcastLogs.map((log) => (
            <div
              key={log.id}
              className="rounded-xl border border-slate-200 bg-[#FAFAFA] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-[#0F172A]">{log.subject}</p>
                <span className="rounded-full bg-[#7C3AED]/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#0F172A]">
                  {log.recipientCount} RECIPIENTS · {log.providerStatus}
                </span>
              </div>
              <p className="mt-1.5 whitespace-pre-line text-xs text-slate-600">{log.body}</p>
              <p className="mt-2 text-[11px] text-slate-400">
                Sent by {log.sentBy} ·{' '}
                {new Date(log.sentAt).toLocaleString('en-IN', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
                {log.eventTitle ? ` · Event: ${log.eventTitle}` : ''}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
