import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  Filter,
  MapPin,
  Search,
  Users,
  Zap,
} from 'lucide-react';
import { CountdownTimer } from '../components/CountdownTimer';
import { FrameGlassArcs } from '../components/FrameGlassArcs';
import { useApp } from '../context/AppContext';
import { usePageScrollAnimations } from '../lib/gsap';
import type { EventCategory, EventMode } from '../types';

const MODES: Array<'All' | EventMode> = [
  'All',
  'Offline - SRPCE Campus',
  'Online',
  'Hybrid',
];

const CATEGORIES: Array<'All' | EventCategory> = [
  'All',
  'Hackathon',
  'Workshop',
  'Tech Talk',
  'Coding Contest',
  'Ideathon',
];

export function LandingPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  usePageScrollAnimations(pageRef);
  const { events, registrations, user } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMode, setSelectedMode] = useState<'All' | EventMode>('All');
  const [selectedCategory, setSelectedCategory] = useState<'All' | EventCategory>('All');

  const nowMs = Date.now();

  const filteredUpcomingEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events
      .filter((evt) => new Date(evt.date).getTime() >= nowMs)
      .filter((evt) => {
        const matchesSearch =
          !q ||
          evt.title.toLowerCase().includes(q) ||
          evt.tagline.toLowerCase().includes(q) ||
          evt.venue.toLowerCase().includes(q) ||
          evt.category.toLowerCase().includes(q);
        const matchesMode = selectedMode === 'All' || evt.mode === selectedMode;
        const matchesCategory =
          selectedCategory === 'All' || evt.category === selectedCategory;
        return matchesSearch && matchesMode && matchesCategory;
      });
  }, [events, searchQuery, selectedMode, selectedCategory, nowMs]);

  const formatEventDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div id="top" ref={pageRef}>
      {/* HERO SECTION */}
      <section className="hero-mesh relative overflow-hidden border-b border-slate-200/70 dark:border-white/10">
        <FrameGlassArcs position="top-hero" />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:px-16">
          <div className="mx-auto max-w-5xl text-center">
            <div className="gsap-hero-item mx-auto inline-flex flex-col items-center gap-3 rounded-2xl border border-[#7C3AED]/20 bg-[#FAF7F2]/95 px-5 py-3 text-left shadow-sm backdrop-blur-md sm:flex-row sm:gap-4 dark:border-white/15 dark:bg-white/10">
              <img
                src="/images/srpce-logo.png"
                alt="Smt. Radhikatai Pandav College of Engineering Crest"
                className="h-12 w-12 shrink-0 rounded-xl bg-white p-1 object-contain shadow-xs sm:h-14 sm:w-14"
              />
              <div className="text-center sm:text-left">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#A3E635]">
                  Official Tech Community · Innovative Titans
                </p>
                <p className="mt-0.5 text-sm font-black tracking-tight text-[#0F172A] sm:text-base lg:text-lg dark:text-white">
                  Smt. Radhikatai Pandav College of Engineering
                </p>
              </div>
            </div>

            <h1 className="gsap-hero-item mt-6 text-4xl font-black tracking-tight text-[#0F172A] sm:text-6xl lg:text-[66px] lg:leading-[1.04] dark:text-white">
              Discover campus{' '}
              <span className="font-[var(--font-serif)] italic font-normal text-[#65A30D] dark:text-[#A3E635]">
                hackathons, fests &amp; workshops.
              </span>
            </h1>

            <p className="gsap-hero-item mx-auto mt-5 max-w-2xl text-base text-slate-700 sm:text-lg dark:text-white">
              Where SRPCE builders, designers, and researchers ship real-world products,
              compete in 24-hour sprints, and lead student-driven tech initiatives on{' '}
              <span className="font-bold text-[#7C3AED] dark:text-[#A3E635]">srpce.ac.in</span>.
            </p>

            {/* Live Stats Bar */}
            <div className="gsap-hero-item mx-auto mt-8 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-center shadow-2xs backdrop-blur-md">
                <p className="text-xl font-extrabold text-[#0F172A]">500+</p>
                <p className="text-xs font-medium text-slate-600">Student Innovators</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-center shadow-2xs backdrop-blur-md">
                <p className="text-xl font-extrabold text-[#0F172A]">25+</p>
                <p className="text-xs font-medium text-slate-600">Hackathons &amp; Workshops</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-center shadow-2xs backdrop-blur-md">
                <p className="text-xl font-extrabold text-[#7C3AED] dark:text-[#A78BFA]">100%</p>
                <p className="text-xs font-medium text-slate-600">Campus-Driven</p>
              </div>
            </div>

            {/* Search & Filter Bar */}
            <div className="gsap-hero-item mx-auto mt-9 max-w-5xl rounded-2xl border border-slate-200 bg-white/85 p-3 shadow-sm backdrop-blur-xl">
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
                <div className="relative md:col-span-6">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    aria-label="Search campus events, hackathons, or venues"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search TitanHack, CTF, Cloud Bootcamp, Auditorium..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="md:col-span-3">
                  <label htmlFor="filter-mode" className="sr-only">
                    Filter by Mode
                  </label>
                  <select
                    id="filter-mode"
                    value={selectedMode}
                    onChange={(e) => setSelectedMode(e.target.value as 'All' | EventMode)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-sm font-medium text-[#0F172A] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  >
                    {MODES.map((m) => (
                      <option key={m} value={m}>
                        Mode: {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label htmlFor="filter-category" className="sr-only">
                    Filter by Category
                  </label>
                  <select
                    id="filter-category"
                    value={selectedCategory}
                    onChange={(e) =>
                      setSelectedCategory(e.target.value as 'All' | EventCategory)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-sm font-medium text-[#0F172A] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        Category: {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED UPCOMING EVENTS & HACKATHONS GRID */}
      <section id="events" className="mx-auto max-w-[1440px] lg:px-14 px-4 py-16 sm:px-6 lg:px-8">
        <div className="gsap-reveal flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              Upcoming Calendar
            </span>
            <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
              Featured Upcoming{' '}
              <span className="font-[var(--font-serif)] italic font-normal">
                Events
              </span>
            </h2>
          </div>

          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#7C3AED] hover:underline"
          >
            All Hackathons, Workshops &amp; Past Archive
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {filteredUpcomingEvents.length === 0 ? (
          <div
            role="status"
            className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center"
          >
            <Filter className="mx-auto h-10 w-10 text-slate-400" />
            <h3 className="mt-3 text-base font-bold text-[#0F172A]">
              No matching upcoming events found
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Try adjusting your search query, mode, or category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedMode('All');
                setSelectedCategory('All');
              }}
              className="mt-4 rounded-full bg-[#0F172A] px-5 py-2 text-xs font-bold text-white"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="gsap-stagger-grid mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredUpcomingEvents.map((event) => {
              const regCount = registrations.filter((r) => r.eventId === event.id).length;
              const isProFree = user?.membershipTier === 'pro' && event.price > 0;

              return (
                <article
                  key={event.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-[#0F172A]/40 hover:shadow-md"
                >
                  <div className="relative h-52 overflow-hidden bg-slate-100">
                    <img
                      src={event.bannerUrl}
                      alt={event.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/65 via-transparent to-transparent" />

                    <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
                      <span className="rounded-full border border-white/25 bg-[#0F172A]/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-xs">
                        {event.category}
                      </span>

                      {event.price === 0 ? (
                        <span className="rounded-full bg-[#7C3AED] px-3 py-1 text-xs font-extrabold text-white shadow-xs">
                          FREE
                        </span>
                      ) : (
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#0F172A] shadow-xs">
                          ₹{event.price}
                          {isProFree && (
                            <span className="ml-1 text-[#7C3AED]">· FREE w/ PRO+</span>
                          )}
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-3.5 left-3.5">
                      <CountdownTimer deadlineIso={event.registrationDeadline} />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
                        {event.mode}
                      </span>
                      <span>·</span>
                      <span>
                        {event.isTeamEvent
                          ? `Team (${event.minTeamSize}–${event.maxTeamSize})`
                          : 'Individual'}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-xl font-extrabold tracking-tight text-[#0F172A] group-hover:text-[#7C3AED] transition">
                      {event.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">
                      {event.tagline}
                    </p>

                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                      <p className="flex items-center gap-2">
                        <Calendar
                          className="h-4 w-4 shrink-0 text-[#7C3AED]"
                          aria-hidden="true"
                        />
                        <span className="font-medium text-[#0F172A]">
                          {formatEventDate(event.date)}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin
                          className="h-4 w-4 shrink-0 text-[#7C3AED]"
                          aria-hidden="true"
                        />
                        <span>{event.venue}</span>
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-4 pt-2">
                      <div className="text-xs">
                        <span className="font-bold text-[#0F172A]">
                          {regCount}/{event.maxSeats}
                        </span>{' '}
                        <span className="text-slate-500">seats filled</span>
                      </div>

                      <Link
                        to={`/events/${event.id}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#7C3AED]"
                      >
                        View Details &amp; Register
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* BENTO PORTAL NAVIGATION CARDS */}
      <section className="border-t border-slate-200/70 py-16 dark:border-white/10">
        <div className="mx-auto max-w-[1440px] lg:px-14 px-4 sm:px-6 lg:px-8">
          <div className="gsap-stagger-grid grid grid-cols-1 gap-6 md:grid-cols-3">
            <Link
              to="/about"
              className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-[#FAFAFA] p-7 transition hover:border-[#0F172A]"
            >
              <div>
                <Building2 className="h-7 w-7 text-[#7C3AED]" />
                <h3 className="mt-4 text-xl font-extrabold text-[#0F172A]">
                  Welcome to SRPCE
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Meet our Director, Principal, Faculty Board, and explore the SRPCE
                  campus ecosystem.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0F172A] group-hover:text-[#7C3AED]">
                About Us <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              to="/membership"
              className="group flex flex-col justify-between rounded-3xl border-2 border-[#0F172A] bg-[#0F172A] p-7 text-white transition hover:shadow-lg"
            >
              <div>
                <Award className="h-7 w-7 text-[#C4B5FD]" />
                <h3 className="mt-4 text-xl font-extrabold text-white">
                  Titan Pro+ Pass
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  Unlock exclusive swags, stickers, free paid workshops, and priority
                  hackathon seating for ₹199/yr.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#C4B5FD]">
                View Titan Pro+ <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              to="/team"
              className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-[#FAFAFA] p-7 transition hover:border-[#0F172A]"
            >
              <div>
                <Users className="h-7 w-7 text-[#7C3AED]" />
                <h3 className="mt-4 text-xl font-extrabold text-[#0F172A]">
                  Team &amp; Community
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Browse SRPCE faculty coordinators, core committee leads, and verified
                  student Titans.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0F172A] group-hover:text-[#7C3AED]">
                Meet the Team <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
