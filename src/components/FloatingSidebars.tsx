import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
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
  Youtube,
} from 'lucide-react';
import { TitanAIChatbot } from './TitanAIChatbot';

const LEFT_NAV = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/about', label: 'About', icon: Info },
  { path: '/sponsors', label: 'Sponsors', icon: Award },
  { path: '/gallery', label: 'Gallery', icon: Image },
  { path: '/team', label: 'Team', icon: Users },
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

  // Hide docks on full-window /login or vault admin
  if (pathname === '/login' || pathname === '/titan-vault-ctrl') {
    return null;
  }

  return (
    <>
      {/* Desktop Left Floating Navigation Dock */}
      <motion.aside
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35 }}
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
      </motion.aside>

      {/* Desktop Right Floating AI & Social Dock */}
      <motion.aside
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35 }}
        aria-label="AI assistant and social links"
        className="no-print fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 lg:flex flex-col items-center gap-2 rounded-full border border-slate-200/90 bg-white/85 p-2 shadow-sm backdrop-blur-md"
      >
        <button
          type="button"
          onClick={() => setAiOpen((v) => !v)}
          title="Titan AI Assistant"
          aria-label="Toggle Titan AI Assistant"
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
      </motion.aside>

      {/* Mobile Bottom Floating Glassmorphic Dock (matching reference) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="no-print fixed bottom-3 left-1/2 z-40 flex w-[calc(100vw-1.25rem)] max-w-md -translate-x-1/2 items-center justify-between rounded-2xl border border-slate-200/90 bg-[#0F172A]/95 px-2 py-1.5 text-slate-300 shadow-xl backdrop-blur-xl lg:hidden"
      >
        {LEFT_NAV.slice(0, 3).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-semibold transition ${
                active ? 'text-[#A3E635]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {/* Center Protruding AI Chat Orb */}
        <div className="relative -mt-6 flex flex-col items-center px-1.5">
          <button
            type="button"
            onClick={() => setAiOpen((v) => !v)}
            aria-label="Open Titan AI Chat"
            className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#A3E635]/70 bg-gradient-to-br from-[#7C3AED] via-[#0F172A] to-[#0F172A] text-[#A3E635] shadow-[0_0_20px_rgba(124,58,237,0.6)] transition active:scale-95"
          >
            <Bot className="h-5 w-5" />
          </button>
          <span className="mt-0.5 text-[10px] font-bold text-[#A3E635]">Chat</span>
        </div>

        {LEFT_NAV.slice(3).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-semibold transition ${
                active ? 'text-[#A3E635]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <TitanAIChatbot open={aiOpen} onClose={() => setAiOpen(false)} />
    </>
  );
}
