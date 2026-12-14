import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Eye,
  EyeOff,
  Globe,
  Home,
  Image,
  Info,
  Mail,
  Users,
} from 'lucide-react';
import { EchoHoodedLogo, TitanAIBuddy } from './TitanAIBuddy';
import { TitanAIChatbot } from './TitanAIChatbot';

const LEFT_NAV = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/about', label: 'About', icon: Info },
  { path: '/sponsors', label: 'Sponsors', icon: Award },
  { path: '/gallery', label: 'Gallery', icon: Image },
  { path: '/team', label: 'Team', icon: Users },
  { path: '/contact', label: 'Contact', icon: Mail },
];

export function FloatingSidebars() {
  const { pathname } = useLocation();
  const [aiOpen, setAiOpen] = useState(false);
  const [buddyVisible, setBuddyVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem('it_buddy_hidden') !== '1';
  });

  if (pathname === '/login' || pathname === '/titan-vault-ctrl') {
    return null;
  }

  const toggleBuddy = () => {
    setBuddyVisible((prev) => {
      const next = !prev;
      localStorage.setItem('it_buddy_hidden', next ? '0' : '1');
      return next;
    });
  };

  return (
    <>
      {/* Desktop Left Sidebar — Compact Fixed-Width Pill Dock (matching Image 2) */}
      <motion.aside
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35 }}
        aria-label="Quick page navigation dock"
        className="no-print fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 lg:flex flex-col items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 p-2 shadow-lg backdrop-blur-xl dark:border-white/15 dark:bg-[#14141C]/85"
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
              className={`group relative flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 ${
                active
                  ? 'bg-[#7C3AED] text-[#A3E635] shadow-[0_4px_14px_rgba(124,58,237,0.45)]'
                  : 'text-slate-600 hover:bg-purple-50 hover:text-[#7C3AED] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="pointer-events-none absolute left-12 whitespace-nowrap rounded-lg bg-[#0F172A] px-2.5 py-1 text-[11px] font-bold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 dark:bg-[#7C3AED]">
                {item.label}
              </span>
            </Link>
          );
        })}
      </motion.aside>

      {/* Bottom-Left AI Chatbot Trigger & Walking AI Buddy Toggle */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="no-print fixed bottom-5 left-4 z-30 hidden lg:flex items-center gap-2 rounded-full border border-slate-200/85 bg-white/90 p-1.5 shadow-lg backdrop-blur-xl dark:border-white/15 dark:bg-[#111624]/90"
      >
        <button
          type="button"
          onClick={() => setAiOpen((v) => !v)}
          title="Titan AI Helper"
          aria-label="Toggle Titan AI Helper"
          className="btn-animated inline-flex h-10 items-center gap-2 rounded-full bg-[#7C3AED] px-3.5 text-xs font-bold text-white shadow-[0_4px_16px_rgba(124,58,237,0.45)] hover:bg-[#6D28D9]"
        >
          <EchoHoodedLogo className="h-5 w-5" />
          <span>Titan AI</span>
        </button>

        <button
          type="button"
          onClick={toggleBuddy}
          title={buddyVisible ? 'Hide Walking AI Buddy' : 'Show Walking AI Buddy'}
          aria-label={buddyVisible ? 'Hide Walking AI Buddy' : 'Show Walking AI Buddy'}
          className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs transition ${
            buddyVisible
              ? 'border-[#A3E635]/60 bg-[#A3E635]/15 text-[#4D7C0F] dark:text-[#A3E635]'
              : 'border-slate-200 text-slate-400 hover:text-[#0F172A] dark:border-white/15 dark:hover:text-white'
          }`}
        >
          {buddyVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
        </button>
      </motion.div>

      {/* Desktop Right Sidebar — Official Social Media Logos */}
      <motion.aside
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35 }}
        aria-label="Official social media links"
        className="no-print fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 lg:flex flex-col items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 p-2 shadow-lg backdrop-blur-xl dark:border-white/15 dark:bg-[#111624]/90"
      >

        {/* Instagram Official Logo */}
        <a
          href="https://www.instagram.com/"
          target="_blank"
          rel="noopener noreferrer"
          title="Instagram"
          aria-label="Instagram"
          className="flex h-9 w-9 items-center justify-center rounded-full transition hover:scale-110"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <defs>
              <linearGradient id="igGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FD5949" />
                <stop offset="50%" stopColor="#D6249F" />
                <stop offset="100%" stopColor="#285AEB" />
              </linearGradient>
            </defs>
            <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#igGrad)" />
            <circle cx="12" cy="12" r="4.2" fill="none" stroke="#fff" strokeWidth="1.8" />
            <circle cx="17.3" cy="6.7" r="1.2" fill="#fff" />
          </svg>
        </a>

        {/* YouTube Official Logo */}
        <a
          href="https://www.youtube.com/"
          target="_blank"
          rel="noopener noreferrer"
          title="YouTube"
          aria-label="YouTube"
          className="flex h-9 w-9 items-center justify-center rounded-full transition hover:scale-110"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <path
              fill="#FF0000"
              d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8Z"
            />
            <polygon fill="#FFFFFF" points="9.6,15.6 15.8,12 9.6,8.4" />
          </svg>
        </a>

        {/* LinkedIn Official Logo */}
        <a
          href="https://www.linkedin.com/"
          target="_blank"
          rel="noopener noreferrer"
          title="LinkedIn"
          aria-label="LinkedIn"
          className="flex h-9 w-9 items-center justify-center rounded-full transition hover:scale-110"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <rect x="2" y="2" width="20" height="20" rx="4" fill="#0A66C2" />
            <path
              fill="#FFFFFF"
              d="M7.5 9.8h2.3v7.7H7.5V9.8Zm1.15-3.7a1.35 1.35 0 1 1 0 2.7 1.35 1.35 0 0 1 0-2.7Zm3.25 3.7h2.2v1.05h.03c.31-.58 1.06-1.2 2.18-1.2 2.33 0 2.76 1.53 2.76 3.53v4.32h-2.3v-3.83c0-.91-.02-2.09-1.27-2.09-1.27 0-1.47.99-1.47 2.02v3.9H11.9V9.8Z"
            />
          </svg>
        </a>

        {/* GitHub Official Logo */}
        <a
          href="https://github.com/"
          target="_blank"
          rel="noopener noreferrer"
          title="GitHub"
          aria-label="GitHub"
          className="flex h-9 w-9 items-center justify-center rounded-full text-[#0F172A] transition hover:scale-110 dark:text-white"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
            <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3Z" />
          </svg>
        </a>

        {/* SRPCE Official Website */}
        <a
          href="https://srpce.ac.in"
          target="_blank"
          rel="noopener noreferrer"
          title="SRPCE Official Website"
          aria-label="SRPCE Official Website"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#7C3AED]/10 text-[#7C3AED] transition hover:scale-110 dark:bg-[#7C3AED]/25 dark:text-[#C4B5FD]"
        >
          <Globe className="h-4 w-4" />
        </a>
      </motion.aside>

      {/* Mobile Bottom Expanding Pill Navigation + Center Glowing Chat Orb */}
      <nav
        aria-label="Mobile expanding pill navigation"
        className="no-print fixed bottom-3 left-1/2 z-40 flex w-[calc(100vw-1rem)] max-w-md -translate-x-1/2 items-center justify-between gap-1 rounded-full border border-slate-200/80 bg-white/90 px-2 py-1.5 shadow-xl backdrop-blur-xl dark:border-white/15 dark:bg-[#14141C]/92 lg:hidden"
      >
        {LEFT_NAV.slice(0, 3).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-label={item.label}
              className={`relative flex h-9 items-center justify-center rounded-full transition-all ${
                active
                  ? 'bg-[#7C3AED] px-3 text-white shadow-[0_4px_14px_rgba(124,58,237,0.45)]'
                  : 'w-9 text-slate-600 hover:text-[#7C3AED] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <AnimatePresence initial={false}>
                {active && (
                  <motion.span
                    initial={{ opacity: 0, width: 0, marginLeft: 0 }}
                    animate={{ opacity: 1, width: 'auto', marginLeft: 6 }}
                    exit={{ opacity: 0, width: 0, marginLeft: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    className="overflow-hidden whitespace-nowrap text-[11px] font-bold"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}

        {/* Center Protruding AI Chat Orb */}
        <div className="relative -mt-6 flex flex-col items-center px-1">
          <button
            type="button"
            onClick={() => setAiOpen((v) => !v)}
            aria-label="Open Titan AI Chat"
            className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#7C3AED] to-[#4C1D95] text-white shadow-[0_0_22px_rgba(124,58,237,0.65)] transition active:scale-95 dark:border-[#111624]"
          >
            <EchoHoodedLogo className="h-7 w-7" />
          </button>
          <span className="mt-0.5 text-[9px] font-extrabold tracking-wider text-[#7C3AED] dark:text-[#A3E635]">
            CHAT
          </span>
        </div>

        {LEFT_NAV.slice(3).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-label={item.label}
              className={`relative flex h-9 items-center justify-center rounded-full transition-all ${
                active
                  ? 'bg-[#7C3AED] px-3 text-white shadow-[0_4px_14px_rgba(124,58,237,0.45)]'
                  : 'w-9 text-slate-600 hover:text-[#7C3AED] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <AnimatePresence initial={false}>
                {active && (
                  <motion.span
                    initial={{ opacity: 0, width: 0, marginLeft: 0 }}
                    animate={{ opacity: 1, width: 'auto', marginLeft: 6 }}
                    exit={{ opacity: 0, width: 0, marginLeft: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    className="overflow-hidden whitespace-nowrap text-[11px] font-bold"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>

      {/* Roaming Interactive AI Buddy */}
      <TitanAIBuddy
        visible={buddyVisible}
        chatOpen={aiOpen}
        onTapBuddy={() => setAiOpen(true)}
        onHideBuddy={() => {
          setBuddyVisible(false);
          localStorage.setItem('it_buddy_hidden', '1');
        }}
      />

      <TitanAIChatbot open={aiOpen} onClose={() => setAiOpen(false)} />
    </>
  );
}
