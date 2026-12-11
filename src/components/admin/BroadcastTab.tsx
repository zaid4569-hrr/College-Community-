import { useMemo, useState } from 'react';
import { CheckCircle2, Mail, Send, ShieldAlert, Sparkles } from 'lucide-react';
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
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [sentBanner, setSentBanner] = useState('');

  const recipientEmails = useMemo(() => {
    if (audience === 'all') {
      return Array.from(new Set(users.map((u) => u.email)));
    }
    if (audience === 'pro') {
      return Array.from(
        new Set(users.filter((u) => u.membershipTier === 'pro').map((u) => u.email))
      );
    }
    return Array.from(
      new Set(
        registrations
          .filter((r) => r.eventId === selectedEventId)
          .map((r) => r.userEmail)
      )
    );
  }, [audience, selectedEventId, users, registrations]);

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
      setError('No recipients match the selected audience.');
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

    // TODO: Connect Resend / Nodemailer / Firebase Trigger Email extension here
    dbService.sendBroadcast(
      {
        subject: parsed.data.subject,
        body: parsed.data.body,
        audience: parsed.data.audience,
        eventId: evtObj?.id,
        eventTitle: evtObj?.title,
        recipientEmails,
        recipientCount: recipientEmails.length,
        sentBy: `${user?.fullName || 'Admin'} (${user?.email || 'admin@srpce.ac.in'})`,
      },
      csrfToken
    );

    refreshAll();
    setSentBanner(
      `Broadcast dispatched to ${recipientEmails.length} recipient(s) and logged below.`
    );
    setSubject('');
    setBody('');
  };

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
              Ready for Resend / Nodemailer / Firebase Trigger Email extension integration.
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Audience
              </label>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as BroadcastAudience)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-[#7C3AED] focus:outline-none"
              >
                <option value="all">All Registered Users</option>
                <option value="pro">Paid Members Only (Titan Pro)</option>
                <option value="event">Registrants of a Specific Event</option>
              </select>
            </div>

            {audience === 'event' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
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

          {/* Recipient Email Preview */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs font-bold text-[#0F172A]">
              Recipient Preview ({recipientEmails.length})
            </p>
            {recipientEmails.length === 0 ? (
              <p className="mt-1 text-xs text-slate-500">
                No recipients found for this audience segment.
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">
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

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-6 py-3 text-sm font-bold text-[#A3E635] transition hover:bg-slate-800"
            >
              <Send className="h-4 w-4" />
              Send Broadcast ({recipientEmails.length})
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
                <span className="rounded-full bg-[#A3E635]/35 px-2.5 py-0.5 text-[10px] font-extrabold text-[#0F172A]">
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
