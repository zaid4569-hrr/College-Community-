import { useMemo, useState } from 'react';
import { Download, Mail, ShieldCheck, Ticket } from 'lucide-react';
import { useApp } from '../../context/AppContext';

function safeCsvCell(value: string): string {
  const cleaned = value.replace(/"/g, '""');
  const neutralized = /^[=+\-@]/.test(cleaned) ? `'${cleaned}` : cleaned;
  return `"${neutralized}"`;
}

export function SecurityAuditTab() {
  const { events, registrations, contactMessages, auditLogs } = useApp();
  const [selectedEventId, setSelectedEventId] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<
    'all' | 'security' | 'warning' | 'info'
  >('all');

  const visibleRegs =
    selectedEventId === 'all'
      ? registrations
      : registrations.filter((r) => r.eventId === selectedEventId);

  const visibleLogs = useMemo(() => {
    if (severityFilter === 'all') return auditLogs;
    return auditLogs.filter((l) => l.severity === severityFilter);
  }, [auditLogs, severityFilter]);

  const exportCsv = () => {
    const header = [
      'Registration Code',
      'Event',
      'Participant',
      'Email',
      'Enrollment No',
      'Branch',
      'Year',
      'Phone',
      'Team Name',
      'Status',
      'Registered At',
    ].join(',');

    const rows = visibleRegs.map((r) => {
      const evtTitle = events.find((e) => e.id === r.eventId)?.title || r.eventId;
      return [
        safeCsvCell(r.registrationCode),
        safeCsvCell(evtTitle),
        safeCsvCell(r.userName),
        safeCsvCell(r.userEmail),
        safeCsvCell(r.enrollmentNo),
        safeCsvCell(r.branch),
        safeCsvCell(r.year),
        safeCsvCell(r.phone),
        safeCsvCell(r.teamName || 'Individual'),
        safeCsvCell(r.status),
        safeCsvCell(r.registeredAt),
      ].join(',');
    });

    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `innovative-titans-registrations-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportSocJson = () => {
    const blob = new Blob([JSON.stringify(visibleLogs, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soc-audit-logs-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Registrations Viewer & CSV Export */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0F172A]">
              <Ticket className="h-5 w-5 text-[#7C3AED]" />
              Event Registrations &amp; CSV Export ({visibleRegs.length})
            </h2>
            <p className="text-xs text-slate-500">
              Formula-injection protected CSV export for SRPCE check-in desks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#0F172A]"
            >
              <option value="all">All Events</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={exportCsv}
              disabled={visibleRegs.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-bold text-[#C4B5FD] hover:bg-slate-800 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 pr-4">Pass ID</th>
                <th className="py-3 pr-4">Participant</th>
                <th className="py-3 pr-4">Event</th>
                <th className="py-3 pr-4">Team</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRegs.map((r) => {
                const evtTitle =
                  events.find((e) => e.id === r.eventId)?.title || r.eventId;
                return (
                  <tr key={r.id}>
                    <td className="py-3 pr-4 font-mono font-bold text-[#7C3AED]">
                      {r.registrationCode}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-bold text-[#0F172A]">{r.userName}</p>
                      <p className="text-slate-500">
                        {r.userEmail} · {r.enrollmentNo}
                      </p>
                    </td>
                    <td className="py-3 pr-4 font-semibold text-slate-700">{evtTitle}</td>
                    <td className="py-3 pr-4 text-slate-600">
                      {r.teamName || 'Individual'}
                    </td>
                    <td className="py-3">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-800">
                        {r.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Contact Us Inbox */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#0F172A]">
          <Mail className="h-5 w-5 text-[#7C3AED]" />
          Contact Form Inbox ({contactMessages.length})
        </h3>
        {contactMessages.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">
            No messages submitted via `/contact` yet.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {contactMessages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-xl border border-slate-200 bg-[#FAFAFA] p-4 text-xs"
              >
                <div className="flex items-center justify-between">
                  <p className="font-bold text-[#0F172A]">
                    {msg.name} ({msg.email})
                  </p>
                  <span className="text-slate-400">
                    {new Date(msg.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="mt-1.5 text-slate-700">{msg.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SOC-Level Security & RBAC Audit Logs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#0F172A]">
              <ShieldCheck className="h-5 w-5 text-[#7C3AED]" />
              SOC-Level Security &amp; Audit Logs ({visibleLogs.length})
            </h3>
            <p className="text-xs text-slate-500">
              Monitors auth events, rate-limits, admin actions, and verification blocks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'security', 'warning', 'info'] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase transition ${
                  severityFilter === sev
                    ? 'bg-[#0F172A] text-[#C4B5FD]'
                    : 'border border-slate-200 bg-white text-slate-600'
                }`}
              >
                {sev}
              </button>
            ))}
            <button
              type="button"
              onClick={exportSocJson}
              className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1 text-[11px] font-bold text-[#0F172A] hover:bg-slate-50"
            >
              <Download className="h-3 w-3" />
              Export JSON
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {visibleLogs.slice(0, 30).map((log) => (
            <div
              key={log.id}
              className="flex flex-col gap-1 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <span
                  className={`mr-2 inline-block rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                    log.severity === 'warning'
                      ? 'bg-amber-100 text-amber-800'
                      : log.severity === 'security'
                        ? 'bg-[#7C3AED]/15 text-[#7C3AED]'
                        : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {log.action}
                </span>
                <span className="font-semibold text-[#0F172A]">{log.actor}</span>
                <span className="ml-2 text-slate-600">— {log.details}</span>
              </div>
              <span className="font-mono text-[10px] text-slate-400">
                {new Date(log.timestamp).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
