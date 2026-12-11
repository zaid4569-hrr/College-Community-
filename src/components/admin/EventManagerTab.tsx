import { useState } from 'react';
import { Pencil, Plus, ShieldAlert, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { adminEventSchema } from '../../lib/security';
import { dbService } from '../../services/db';
import type { CampusEvent, EventCategory, EventMode } from '../../types';

const MODES: EventMode[] = ['Offline - SRPCE Campus', 'Online', 'Hybrid'];
const CATEGORIES: EventCategory[] = [
  'Hackathon',
  'Workshop',
  'Tech Talk',
  'Coding Contest',
  'Ideathon',
];

const toLocalDatetimeInput = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

export function EventManagerTab() {
  const { events, registrations, csrfToken, refreshAll } = useApp();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [bannerUrl, setBannerUrl] = useState(
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80'
  );
  const [date, setDate] = useState('2027-01-15T10:00');
  const [registrationDeadline, setRegistrationDeadline] = useState('2027-01-12T23:59');
  const [mode, setMode] = useState<EventMode>('Offline - SRPCE Campus');
  const [venue, setVenue] = useState('SRPCE Auditorium, Block A');
  const [category, setCategory] = useState<EventCategory>('Hackathon');
  const [price, setPrice] = useState('0');
  const [maxSeats, setMaxSeats] = useState('100');
  const [prizePool, setPrizePool] = useState('₹20,000 + Certificates');
  const [isTeamEvent, setIsTeamEvent] = useState(true);
  const [minTeamSize, setMinTeamSize] = useState('2');
  const [maxTeamSize, setMaxTeamSize] = useState('4');
  const [rules, setRules] = useState<string[]>([
    'Valid SRPCE or college student ID is mandatory.',
    'All submissions must be original work built during the event.',
  ]);
  const [ruleDraft, setRuleDraft] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<CampusEvent | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setTagline('');
    setDescription('');
    setPrice('0');
    setMaxSeats('100');
    setRules([
      'Valid SRPCE or college student ID is mandatory.',
      'All submissions must be original work built during the event.',
    ]);
    setError('');
  };

  const startEdit = (evt: CampusEvent) => {
    setEditingId(evt.id);
    setTitle(evt.title);
    setTagline(evt.tagline);
    setDescription(evt.description);
    setBannerUrl(evt.bannerUrl);
    setDate(toLocalDatetimeInput(evt.date));
    setRegistrationDeadline(toLocalDatetimeInput(evt.registrationDeadline));
    setMode(evt.mode);
    setVenue(evt.venue);
    setCategory(evt.category);
    setPrice(String(evt.price));
    setMaxSeats(String(evt.maxSeats));
    setPrizePool(evt.prizePool);
    setIsTeamEvent(evt.isTeamEvent);
    setMinTeamSize(String(evt.minTeamSize));
    setMaxTeamSize(String(evt.maxTeamSize));
    setRules(evt.rules);
    setError('');
    setSuccessMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddRule = () => {
    const trimmed = ruleDraft.trim();
    if (!trimmed) return;
    setRules((prev) => [...prev, trimmed]);
    setRuleDraft('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const parsed = adminEventSchema.safeParse({
      title,
      tagline,
      description,
      bannerUrl,
      date,
      registrationDeadline,
      mode,
      venue,
      category,
      price,
      maxSeats,
      prizePool,
      isTeamEvent,
      minTeamSize: isTeamEvent ? minTeamSize : 1,
      maxTeamSize: isTeamEvent ? maxTeamSize : 1,
      rules,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Invalid event details');
      return;
    }

    const existing = editingId ? events.find((ev) => ev.id === editingId) : undefined;

    dbService.saveEvent(
      {
        id: editingId || undefined,
        ...parsed.data,
        date: new Date(parsed.data.date).toISOString(),
        registrationDeadline: new Date(parsed.data.registrationDeadline).toISOString(),
        organizerName: existing?.organizerName || 'Innovative Titans · SRPCE',
        organizerContact: existing?.organizerContact || 'events@srpce.ac.in',
        eligibility: existing?.eligibility || 'Open to all SRPCE students.',
        judgingCriteria: existing?.judgingCriteria || [
          'Technical Execution (40%)',
          'Innovation & Impact (30%)',
          'Presentation & UI (30%)',
        ],
        schedule: existing?.schedule || [
          {
            time: '10:00 AM',
            title: 'Check-in & Kickoff',
            description: 'Reporting at SRPCE venue and briefing.',
          },
        ],
      },
      csrfToken
    );

    refreshAll();
    setSuccessMsg(editingId ? 'Event updated successfully.' : 'New event published!');
    resetForm();
  };

  return (
    <div className="space-y-8">
      {/* Add / Edit Event Form */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="text-lg font-extrabold text-[#0F172A]">
            {editingId ? 'Edit Campus Event' : 'Create New Event / Hackathon'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <X className="h-3.5 w-3.5" />
              Cancel Edit
            </button>
          )}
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
        {successMsg && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800"
          >
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Event Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. SRPCE GenAI Sprint 2027"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Short Tagline
            </label>
            <input
              type="text"
              required
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="One-line pitch for the event card"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Full overview of the event, tracks, and outcomes..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Banner Image URL (https://)
            </label>
            <input
              type="url"
              required
              value={bannerUrl}
              onChange={(e) => setBannerUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Venue
            </label>
            <input
              type="text"
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Event Date &amp; Time
            </label>
            <input
              type="datetime-local"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Registration Deadline
            </label>
            <input
              type="datetime-local"
              required
              value={registrationDeadline}
              onChange={(e) => setRegistrationDeadline(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mode</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as EventMode)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium focus:border-[#7C3AED] focus:outline-none"
              >
                {MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium focus:border-[#7C3AED] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Price (₹, 0=Free)
              </label>
              <input
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Max Seats
              </label>
              <input
                type="number"
                min={5}
                value={maxSeats}
                onChange={(e) => setMaxSeats(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Prize Pool
              </label>
              <input
                type="text"
                value={prizePool}
                onChange={(e) => setPrizePool(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-2 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={isTeamEvent}
                onChange={(e) => setIsTeamEvent(e.target.checked)}
                className="h-4 w-4 accent-[#0F172A]"
              />
              Team Event
            </label>
            {isTeamEvent && (
              <div className="flex items-center gap-2 text-xs">
                <span>Min:</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={minTeamSize}
                  onChange={(e) => setMinTeamSize(e.target.value)}
                  className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1"
                />
                <span>Max:</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={maxTeamSize}
                  onChange={(e) => setMaxTeamSize(e.target.value)}
                  className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1"
                />
              </div>
            )}
          </div>

          {/* Dynamic Rules Builder */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Rules &amp; Guidelines Builder
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={ruleDraft}
                onChange={(e) => setRuleDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddRule();
                  }
                }}
                placeholder="Add a rule bullet point and press Add..."
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddRule}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-200"
              >
                <Plus className="h-4 w-4" />
                Add Rule
              </button>
            </div>
            <ul className="mt-2.5 space-y-1.5">
              {rules.map((r, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700"
                >
                  <span>
                    {idx + 1}. {r}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRules((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label={`Remove rule ${idx + 1}`}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 flex justify-end pt-2">
            <button
              type="submit"
              className="rounded-full bg-[#0F172A] px-6 py-2.5 text-sm font-bold text-[#A3E635] transition hover:bg-slate-800"
            >
              {editingId ? 'Save Event Changes' : 'Publish Event'}
            </button>
          </div>
        </form>
      </div>

      {/* Manage Events Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="text-lg font-extrabold text-[#0F172A]">
          Manage Events ({events.length})
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 pr-4">Event</th>
                <th className="py-3 pr-4">Category &amp; Mode</th>
                <th className="py-3 pr-4">Fee</th>
                <th className="py-3 pr-4">Registrations</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((evt) => {
                const count = registrations.filter((r) => r.eventId === evt.id).length;
                return (
                  <tr key={evt.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4">
                      <p className="font-bold text-[#0F172A]">{evt.title}</p>
                      <p className="text-xs text-slate-500">{evt.venue}</p>
                    </td>
                    <td className="py-3.5 pr-4 text-xs">
                      <span className="font-semibold text-[#7C3AED]">{evt.category}</span>
                      <p className="text-slate-500">{evt.mode}</p>
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-bold">
                      {evt.price === 0 ? 'FREE' : `₹${evt.price}`}
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-semibold">
                      {count} / {evt.maxSeats}
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(evt)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(evt)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-extrabold text-[#0F172A]">Delete Event?</h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to delete{' '}
              <span className="font-bold text-[#0F172A]">{deleteTarget.title}</span>?
              Associated registrations will also be removed.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  dbService.deleteEvent(deleteTarget.id, csrfToken);
                  setDeleteTarget(null);
                  refreshAll();
                }}
                className="rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
