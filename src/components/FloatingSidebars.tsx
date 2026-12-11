import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Award,
  Bot,
  Github,
  Globe,
  Home,
  Image,
  Info,
  Instagram,
  Linkedin,
  Mail,
  Users,
  X,
  Youtube,
} from 'lucide-react';

const LEFT_NAV = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/about', label: 'About Us', icon: Info },
  { path: '/sponsors', label: 'Sponsors', icon: Award },
  { path: '/gallery', label: 'Gallery', icon: Image },
  { path: '/team', label: 'Team & Community', icon: Users },
  { path: '/contact', label: 'Contact', icon: Mail },
];

const SOCIALS = [
  { label: 'Instagram', icon: Instagram, href: 'https://instagram.com' },
  { label: 'YouTube', icon: Youtube, href: 'https://youtube.com' },
  { label: 'LinkedIn', icon: Linkedin, href: 'https://linkedin.com' },
  { label: 'GitHub', icon: Github, href: 'https://github.com' },
  { label: 'SRPCE Website', icon: Globe, href: 'https://srpce.ac.in' },
];

export function FloatingSidebars() {
  const { pathname } = useLocation();
  const [aiOpen, setAiOpen] = useState(false);

  // Hide floating sidebars on full-window /login or /admin
  if (pathname === '/login' || pathname === '/admin') {
    return null;
  }

  return (
    <>
      {/* Left Floating Navigation Dock (Desktop) */}
      <aside
        aria-label="Quick page navigation dock"
        className="no-print fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 lg:flex flex-col items-center gap-2 rounded-full border border-slate-200/90 bg-white/85 p-2 shadow-sm backdrop-blur-md"
      >
        {LEFT_NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              title={item.label}
              aria-label={item.label}
              className={`group relative flex h-10 w-10 items-center justify-center rounded-full transition ${
                active
                  ? 'bg-[#0F172A] text-[#A3E635] shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="pointer-events-none absolute left-12 whitespace-nowrap rounded-lg bg-[#0F172A] px-2.5 py-1 text-[11px] font-bold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                {item.label}
              </span>
            </Link>
          );
        })}
      </aside>

      {/* Right Floating AI & Social Dock (Desktop) */}
      <aside
        aria-label="AI assistant and social links"
        className="no-print fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 lg:flex flex-col items-center gap-2 rounded-full border border-slate-200/90 bg-white/85 p-2 shadow-sm backdrop-blur-md"
      >
        <button
          type="button"
          onClick={() => setAiOpen((v) => !v)}
          title="Titan AI Guide"
          aria-label="Toggle Titan AI Guide"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#0F172A] text-[#A3E635] shadow-sm transition hover:scale-105"
        >
          <Bot className="h-5 w-5" />
        </button>

        <div className="h-px w-5 bg-slate-200" />

        {SOCIALS.map((s) => {
          const Icon = s.icon;
          return (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              title={s.label}
              aria-label={s.label}
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-[#7C3AED]"
            >
              <Icon className="h-4 w-4" />
            </a>
          );
        })}

        {aiOpen && (
          <div className="absolute right-14 top-0 w-64 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-700 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="font-extrabold text-[#0F172A]">Titan AI Guide</span>
              <button
                type="button"
                onClick={() => setAiOpen(false)}
                aria-label="Close AI guide"
                className="text-slate-400 hover:text-[#0F172A]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-2 leading-relaxed text-slate-600">
              Explore upcoming SRPCE hackathons, grab swags &amp; stickers with Titan Pro+,
              or connect with our faculty &amp; core leads.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Link
                to="/events"
                onClick={() => setAiOpen(false)}
                className="rounded-full bg-[#0F172A] px-2.5 py-1 text-[11px] font-bold text-[#A3E635]"
              >
                Events
              </Link>
              <Link
                to="/membership"
                onClick={() => setAiOpen(false)}
                className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-[#0F172A]"
              >
                Titan Pro+
              </Link>
              <Link
                to="/contact"
                onClick={() => setAiOpen(false)}
                className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-[#0F172A]"
              >
                Contact
              </Link>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
