import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Bot,
  Calendar,
  Compass,
  Github,
  Globe,
  Home,
  Info,
  Instagram,
  LayoutDashboard,
  Linkedin,
  Mail,
  Maximize2,
  Minimize2,
  Orbit,
  Sparkles,
  Users,
  Youtube,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DigitalCountdown } from './CountdownTimer';

interface HeroOverlayProps {
  orbitEnabled: boolean;
  onToggleOrbit: () => void;
  targetDateIso?: string;
}

const LEFT_DOCK_ITEMS = [
  { id: 'top', label: 'Home', icon: Home, target: '#top' },
  { id: 'about', label: 'About', icon: Info, target: '#events' },
  { id: 'events', label: 'Events', icon: Calendar, target: '#events' },
  { id: 'membership', label: 'Membership', icon: Award, target: '#membership' },
  { id: 'team', label: 'Team', icon: Users, target: '#community' },
  { id: 'contact', label: 'Contact', icon: Mail, target: '#footer' },
];

const SOCIAL_LINKS = [
  { label: 'Instagram', icon: Instagram, href: 'https://instagram.com' },
  { label: 'YouTube', icon: Youtube, href: 'https://youtube.com' },
  { label: 'LinkedIn', icon: Linkedin, href: 'https://linkedin.com' },
  { label: 'GitHub', icon: Github, href: 'https://github.com' },
  { label: 'SRPCE Website', icon: Globe, href: 'https://srpce.ac.in' },
];

export function HeroOverlay({
  orbitEnabled,
  onToggleOrbit,
  targetDateIso = '2026-12-28T09:00:00+05:30',
}: HeroOverlayProps) {
  const { user, openAuthModal } = useApp();
  const [activeDock, setActiveDock] = useState('top');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  const scrollToSection = (target: string, dockId?: string) => {
    if (dockId) setActiveDock(dockId);
    const id = target.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Fullscreen may be blocked in embedded previews
    }
  };

  return (
    <div className="pointer-events-none relative z-10 flex h-full w-full flex-col justify-between px-4 py-5 sm:px-8 sm:py-6">
      {/* Top Minimalist Translucent Navbar */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="pointer-events-auto mx-auto flex w-full max-w-7xl items-center justify-between rounded-full border border-white/10 bg-black/35 px-4 py-2.5 backdrop-blur-md sm:px-6"
      >
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-300 to-amber-500 text-xs font-black text-[#040b0d]">
            IT
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-extrabold tracking-widest text-white sm:text-sm">
              INNOVATIVE TITANS
            </span>
            <span className="text-[9px] font-semibold tracking-[0.2em] text-cyan-300/80">
              SRPCE · SRPC.AC.IN
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6" aria-label="Hero navigation">
          {[
            { label: 'EVENTS', target: '#events' },
            { label: 'WORKSHOPS', target: '#events' },
            { label: 'MEMBERSHIPS', target: '#membership' },
            { label: 'TEAM', target: '#community' },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => scrollToSection(item.target)}
              className="text-[11px] font-bold tracking-[0.2em] text-slate-300 transition hover:text-amber-300"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <Link
              to="/dashboard"
              aria-label="Open My Dashboard"
              title="My Dashboard"
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 text-[11px] font-bold tracking-wider text-amber-300 transition hover:bg-amber-400/20"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">DASHBOARD</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('signin')}
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-bold tracking-wider text-white transition hover:border-amber-400/50 hover:text-amber-300"
            >
              SIGN IN
            </button>
          )}
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-300"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </motion.header>

      {/* Middle Row: Left Floating Dock + Center-Left Hero Content + Right Floating Dock */}
      <div className="relative mx-auto flex w-full max-w-7xl flex-1 items-center justify-between gap-4 py-6">
        {/* Left Floating Dock */}
        <motion.aside
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          aria-label="Quick section jump dock"
          className="pointer-events-auto hidden md:flex flex-col items-center gap-2 rounded-full border border-white/10 bg-black/40 p-2 backdrop-blur-md"
        >
          {LEFT_DOCK_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeDock === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => scrollToSection(item.target, item.id)}
                className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                  isActive
                    ? 'bg-amber-400/20 text-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.45)] ring-1 ring-amber-400/50'
                    : 'text-slate-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
              </button>
            );
          })}
        </motion.aside>

        {/* Center-Left Hero Content */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="flex-1 md:pl-8 lg:pl-12"
        >
          <div className="max-w-xl space-y-5">
            <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-950/50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-200 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              SRPCE FLAGSHIP TECH PORTAL
            </div>

            <div>
              <h1 className="text-4xl font-black tracking-tight text-white sm:text-6xl lg:text-[64px] lg:leading-[1.02]">
                INNOVATIVE{' '}
                <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-200 bg-clip-text text-transparent">
                  TITANS
                </span>
              </h1>
              <p className="mt-2.5 flex items-center gap-2 text-sm font-semibold tracking-wide text-cyan-200/90 sm:text-base">
                <Compass className="h-4 w-4 text-amber-400" />
                TITANHACK 2026 · 28th Dec 2026 · SRPCE Campus
              </p>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-300/85 sm:text-sm">
                The official student tech &amp; innovation community of Smt. Radhikatai
                Pandav College of Engineering. Build, compete, and ship in 24-hour
                sprints.
              </p>
            </div>

            {/* Digital 7-Segment-Style Countdown Timer */}
            <div className="pointer-events-auto">
              <DigitalCountdown targetIso={targetDateIso} />
            </div>

            {/* Primary CTA */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection('#events', 'events')}
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 px-6 py-3 text-xs font-black tracking-[0.14em] text-[#040b0d] shadow-[0_0_25px_rgba(251,191,36,0.4)] transition hover:scale-[1.02] hover:shadow-[0_0_35px_rgba(251,191,36,0.65)] sm:text-sm"
              >
                REGISTER NOW
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('#membership', 'membership')}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-5 py-3 text-xs font-bold tracking-wider text-white backdrop-blur-md transition hover:border-cyan-400/60 hover:text-cyan-200"
              >
                TITAN PRO PASS
              </button>
            </div>
          </div>
        </motion.div>

        {/* Right Floating Dock */}
        <motion.aside
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          aria-label="AI Assistant and social links dock"
          className="pointer-events-auto relative hidden sm:flex flex-col items-center gap-2.5 rounded-full border border-white/10 bg-black/40 p-2 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setAiOpen((v) => !v)}
            aria-label="Open Titan AI Assistant"
            title="Titan AI Assistant"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-amber-400 text-[#040b0d] shadow-[0_0_18px_rgba(34,211,238,0.55)] transition hover:scale-105"
          >
            <Bot className="h-5 w-5" />
          </button>

          <div className="h-px w-5 bg-white/15" />

          {SOCIAL_LINKS.map((soc) => {
            const Icon = soc.icon;
            return (
              <a
                key={soc.label}
                href={soc.href}
                target="_blank"
                rel="noreferrer"
                aria-label={soc.label}
                title={soc.label}
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-amber-300"
              >
                <Icon className="h-4 w-4" />
              </a>
            );
          })}

          {aiOpen && (
            <div className="absolute right-14 top-0 w-64 rounded-2xl border border-cyan-400/30 bg-[#051014]/95 p-4 text-left text-xs text-slate-200 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="font-bold text-amber-300">Titan AI Guide</span>
                <button
                  type="button"
                  onClick={() => setAiOpen(false)}
                  aria-label="Close AI guide"
                  className="text-slate-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-2 leading-relaxed text-slate-300">
                Ready for TitanHack 2026 on Dec 28? Scroll to Events to register your team
                or upgrade to Titan Pro for free workshop entry.
              </p>
            </div>
          )}
        </motion.aside>
      </div>

      {/* Bottom Center: 3D Controls Toggle */}
      <div className="flex justify-center pb-1">
        <button
          type="button"
          onClick={onToggleOrbit}
          aria-pressed={orbitEnabled}
          className={`pointer-events-auto inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold tracking-wider backdrop-blur-md transition ${
            orbitEnabled
              ? 'border-amber-400 bg-amber-400/20 text-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.4)]'
              : 'border-white/15 bg-black/45 text-slate-300 hover:border-white/30 hover:text-white'
          }`}
        >
          <Orbit className="h-3.5 w-3.5" />
          3D Controls {orbitEnabled ? '· ON (Drag to Rotate)' : ''}
        </button>
      </div>
    </div>
  );
}
