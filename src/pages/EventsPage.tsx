import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Flame,
  History,
  MapPin,
  Search,
  Zap,
} from 'lucide-react';
import { CountdownTimer } from '../components/CountdownTimer';
import { useApp } from '../context/AppContext';
import { usePageScrollAnimations } from '../lib/gsap';
import type { CampusEvent, EventCategory, EventMode } from '../types';

type EventTab = 'Hackathon' | 'Workshop' | 'Coding Contest' | 'Ideathon' | 'Tech Talk' | 'All';

const TABS: Array<{ id: EventTab; label: string }> = [
  { id: 'Hackathon', label: 'Hackathons' },
  { id: 'Workshop', label: 'Workshops' },
  { id: 'Coding Contest', label: 'Coding Contests' },
  { id: 'Ideathon', label: 'Ideathons' },
  { id: 'Tech Talk', label: 'Tech Talks' },
  { id: 'All', label: 'All Events' },
];

const MODES: Array<'All' | EventMode> = [
  'All',
  'Offline - SRPCE Campus',
  'Online',
  'Hybrid',
];

export function EventsPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  usePageScrollAnimations(pageRef);
  const { events, registrations, user } = useApp();
  const [activeTab, setActiveTab] = useState<EventTab>('Hackathon');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMode, setSelectedMode] = useState<'All' | EventMode>('All');

  const nowMs = Date.now();

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((evt) => {
      const matchesTab = activeTab === 'All' || evt.category === (activeTab as EventCategory);
      const matchesMode = selectedMode === 'All' || evt.mode === selectedMode;
      const matchesQuery =
        !q ||
        evt.title.toLowerCase().includes(q) ||
        evt.tagline.toLowerCase().includes(q) ||
        evt.venue.toLowerCase().includes(q);
      return matchesTab && matchesMode && matchesQuery;
    });
  }, [events, activeTab, selectedMode, searchQuery]);

  const upcomingEvents = useMemo(
    () =>
      filtered
        .filter((e) => new Date(e.date).getTime() >= nowMs)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    [filtered, nowMs]
  );

  const pastEvents = useMemo(
    () =>
      filtered
        .filter((e) => new Date(e.date).getTime() < nowMs)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [filtered, nowMs]
  );

  const renderEventCard = (event: CampusEvent, isPast = false) => {
    const regCount = registrations.filter((r) => r.eventId === event.id).length;
    const isProFree = user?.membershipTier === 'pro' && event.price > 0;

    return (
      <article
        key={event.id}
        className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition ${
          isPast
            ? 'border-slate-200 opacity-90 hover:opacity-100'
            : 'border-slate-200 hover:border-[#0F172A]/40 hover:shadow-md'
        }`}
      >
        <div className="relative h-48 overflow-hidden bg-slate-100">
          <img
            src={event.bannerUrl}
            alt={event.title}
            className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
              isPast ? 'grayscale-[30%]' : ''
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/70 via-transparent to-transparent" />

          <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#0F172A]/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
              {event.category}
            </span>
            {isPast ? (
              <span className="rounded-full bg-slate-900/80 px-3 py-1 text-[11px] font-bold text-slate-200">
                COMPLETED
              </span>
            ) : event.price === 0 ? (
              <span className="rounded-full bg-[#7C3AED] px-3 py-1 text-xs font-extrabold text-white">
                FREE
              </span>
            ) : (
              <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#0F172A]">
                ₹{event.price}
                {isProFree && <span className="ml-1 text-[#7C3AED]">· FREE w/ PRO+</span>}
              </span>
            )}
          </div>

          {!isPast && (
            <div className="absolute bottom-3 left-3.5">
              <CountdownTimer deadlineIso={event.registrationDeadline} />
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
              {event.mode}
            </span>
            <span>·</span>
            <span>{event.prizePool}</span>
          </div>

          <h3 className="mt-2.5 text-lg font-extrabold tracking-tight text-[#0F172A] group-hover:text-[#7C3AED]">
            {event.title}
          </h3>
          <p className="mt-1 text-xs text-slate-600 line-clamp-2">{event.tagline}</p>

          <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <p className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-[#7C3AED]" />
              {new Date(event.date).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-[#7C3AED]" />
              {event.venue}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between pt-2">
            <span className="text-xs text-slate-500">
              <strong className="text-[#0F172A]">{regCount}</strong>/{event.maxSeats} seats
            </span>
            <Link
              to={`/events/${event.id}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#7C3AED]"
            >
              {isPast ? 'View Archive' : 'View Details & Register'}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div ref={pageRef} className="mx-auto max-w-[1440px] lg:px-14 px-4 py-12 sm:px-6 lg:px-8">
      <div className="gsap-hero-item">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
          <Zap className="h-3.5 w-3.5" />
          SRPCE Tech Calendar
        </span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#0F172A]">
          Events &amp;{' '}
          <span className="font-[var(--font-serif)] italic font-normal text-[#7C3AED]">
            Hackathons
          </span>
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Switch between upcoming hackathons, hands-on workshops, coding contests, and past
          editions.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="mt-7 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              activeTab === tab.id
                ? 'bg-[#0F172A] text-[#C4B5FD]'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search & Mode Filter */}
      <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:grid-cols-12">
        <div className="relative sm:col-span-8">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, track, or SRPCE venue..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm focus:border-[#7C3AED] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value as 'All' | EventMode)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-sm font-medium focus:border-[#7C3AED] focus:bg-white focus:outline-none"
          >
            {MODES.map((m) => (
              <option key={m} value={m}>
                Mode: {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* UPCOMING SECTION (Main Importance) */}
      <section className="mt-10">
        <div className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-[#7C3AED]" />
          <h2 className="text-2xl font-extrabold text-[#0F172A]">
            Upcoming {activeTab === 'All' ? 'Events' : `${activeTab}s`} (
            {upcomingEvents.length})
          </h2>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
            No upcoming {activeTab === 'All' ? 'events' : `${activeTab.toLowerCase()}s`}{' '}
            match your filter right now.
          </div>
        ) : (
          <div className="gsap-stagger-grid mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
            {upcomingEvents.map((e) => renderEventCard(e, false))}
          </div>
        )}
      </section>

      {/* PAST SECTION */}
      {pastEvents.length > 0 && (
        <section className="mt-14 border-t border-slate-200 pt-10">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-slate-500" />
            <h2 className="text-xl font-extrabold text-slate-700">
              Past {activeTab === 'All' ? 'Events' : `${activeTab}s`} Archive (
              {pastEvents.length})
            </h2>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
            {pastEvents.map((e) => renderEventCard(e, true))}
          </div>
        </section>
      )}
    </div>
  );
}
