import { useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';
import { usePageScrollAnimations } from '../lib/gsap';

const GALLERY_ITEMS = [
  {
    id: 'gal_1',
    title: 'Smart Campus Hack 2025 Opening Keynote',
    category: 'Hackathons',
    date: 'Nov 2025 · SRPCE Auditorium',
    image:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'gal_2',
    title: '24-Hour Prototyping Sprint at Innovation Lab',
    category: 'Hackathons',
    date: 'Nov 2025 · Block A Lab',
    image:
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'gal_3',
    title: 'Cloud & GenAI Hands-On Cohort',
    category: 'Workshops',
    date: 'Sep 2026 · Seminar Hall 2',
    image:
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'gal_4',
    title: 'CyberSec CTF War Room',
    category: 'Workshops',
    date: 'Oct 2026 · Cyber Security Lab',
    image:
      'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'gal_5',
    title: 'Core Committee & Faculty Planning Meet',
    category: 'Campus Life',
    date: 'Aug 2026 · SRPCE Campus',
    image:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'gal_6',
    title: 'UI/UX Design Critique & Demo Day',
    category: 'Campus Life',
    date: 'Oct 2026 · Innovation Lab',
    image:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80',
  },
];

const FILTERS = ['All', 'Hackathons', 'Workshops', 'Campus Life'] as const;

export function GalleryPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  usePageScrollAnimations(pageRef);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [lightbox, setLightbox] = useState<(typeof GALLERY_ITEMS)[number] | null>(null);

  const visible =
    filter === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === filter);

  return (
    <div ref={pageRef} className="mx-auto max-w-[1440px] lg:px-14 px-4 py-12 sm:px-6 lg:px-8">
      <div className="gsap-hero-item flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
            <Camera className="h-3.5 w-3.5" />
            Campus Moments
          </span>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#0F172A]">
            Titans{' '}
            <span className="font-[var(--font-serif)] italic font-normal text-[#7C3AED]">
              Gallery
            </span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Highlights from SRPCE hackathons, late-night sprints, workshops, and demo days.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === f
                  ? 'border-[#0F172A] bg-[#0F172A] text-[#C4B5FD]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="gsap-stagger-grid mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightbox(item)}
            className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition hover:border-[#0F172A]/40 hover:shadow-md"
          >
            <div className="relative h-56 overflow-hidden bg-slate-100">
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full bg-[#0F172A]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#C4B5FD]">
                {item.category}
              </span>
            </div>
            <div className="p-4">
              <h2 className="text-sm font-extrabold text-[#0F172A]">{item.title}</h2>
              <p className="mt-1 text-xs text-slate-500">{item.date}</p>
            </div>
          </button>
        ))}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close image preview"
              className="absolute right-4 top-4 z-10 rounded-full bg-[#0F172A]/80 p-2 text-white hover:bg-[#0F172A]"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightbox.image}
              alt={lightbox.title}
              className="max-h-[70vh] w-full object-cover"
            />
            <div className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                {lightbox.category}
              </p>
              <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]">
                {lightbox.title}
              </h3>
              <p className="text-xs text-slate-500">{lightbox.date}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
