import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';
import { ThemeSwitch } from './unlumen-ui/theme-switch';

export function Navbar() {
  const { user, role, registrations, signOut } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dashMenuOpen, setDashMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  if (pathname === '/login') {
    return null;
  }

  const userRegCount = user
    ? registrations.filter((r) => r.userId === user.id).length
    : 0;

  const navLinkClass = (path: string) =>
    `rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
      pathname === path
        ? 'bg-[#7C3AED] text-white font-semibold shadow-[0_0_16px_rgba(124,58,237,0.38)]'
        : 'text-slate-700 hover:bg-purple-50 hover:text-[#7C3AED] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
    }`;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl transition-colors dark:border-white/10 dark:bg-[#090B10]/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] rounded-lg"
        >
          <BrandLogo variant="auto" />
        </Link>

        {/* Center Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          <Link to="/" className={navLinkClass('/')}>
            Home
          </Link>
          <Link to="/events" className={navLinkClass('/events')}>
            Events &amp; Hackathons
          </Link>
          <Link to="/membership" className={navLinkClass('/membership')}>
            Titan Pro+
          </Link>
          <Link to="/team" className={navLinkClass('/team')}>
            Team &amp; Community
          </Link>
        </nav>

        {/* Right Actions (Desktop) */}
        <div className="hidden md:flex items-center gap-2.5">
          <ThemeSwitch />

          {!user ? (
            <>
              <Link
                to="/login"
                className="rounded-full border border-slate-300/80 bg-white/80 px-4 py-2 text-sm font-semibold text-[#0F172A] transition hover:border-[#7C3AED]/50 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              >
                Sign In
              </Link>
              <Link
                to="/login?mode=signup"
                className="btn-animated inline-flex items-center gap-1.5 rounded-full bg-[#7C3AED] px-4 py-2 text-sm font-semibold text-white shadow-[0_4px_16px_rgba(124,58,237,0.35)] transition hover:bg-[#6D28D9]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#A3E635]" aria-hidden="true" />
                Join Community
              </Link>
            </>
          ) : (
            <>
              {role === 'admin' && (
                <Link
                  to="/titan-vault-ctrl"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#7C3AED]/35 bg-[#7C3AED]/10 px-3.5 py-1.5 text-xs font-bold text-[#7C3AED] transition hover:bg-[#7C3AED]/20 dark:text-[#C4B5FD]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Control Vault
                </Link>
              )}

              {/* Functional Dashboard Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDashMenuOpen((v) => !v)}
                  aria-expanded={dashMenuOpen}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/85 py-1 pl-1.5 pr-3.5 text-sm font-semibold text-[#0F172A] transition hover:border-[#7C3AED]/45 dark:border-white/15 dark:bg-white/5 dark:text-white"
                >
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    className="h-7 w-7 rounded-full object-cover border border-slate-200 dark:border-white/20"
                  />
                  <span>My Dashboard</span>
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#7C3AED] px-1.5 text-[11px] font-extrabold text-white">
                    {userRegCount}
                  </span>
                </button>

                {dashMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200/90 bg-white/95 p-1.5 shadow-xl backdrop-blur-xl dark:border-white/15 dark:bg-[#111624]/95">
                    <Link
                      to="/dashboard"
                      onClick={() => setDashMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-purple-50 hover:text-[#7C3AED] dark:text-slate-200 dark:hover:bg-white/10"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5 text-[#7C3AED]" />
                      Dashboard Overview
                    </Link>
                    <Link
                      to="/events"
                      onClick={() => setDashMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-purple-50 hover:text-[#7C3AED] dark:text-slate-200 dark:hover:bg-white/10"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#84CC16]" />
                      Explore Events ({userRegCount})
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setDashMenuOpen(false);
                        signOut();
                        navigate('/');
                      }}
                      className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-slate-100 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-white/10 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeSwitch />
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-[#0F172A] dark:border-white/15 dark:bg-white/5 dark:text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Dropdown Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white/95 px-4 py-4 space-y-3 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-[#090B10]/95">
          <div className="grid grid-cols-2 gap-2">
            {[
              { to: '/', label: 'Home' },
              { to: '/about', label: 'About SRPCE' },
              { to: '/events', label: 'Events' },
              { to: '/membership', label: 'Titan Pro+' },
              { to: '/sponsors', label: 'Sponsors' },
              { to: '/gallery', label: 'Gallery' },
              { to: '/team', label: 'Team & Community' },
              { to: '/contact', label: 'Contact Us' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                  pathname === item.to
                    ? 'bg-[#7C3AED] text-white shadow-[0_4px_12px_rgba(124,58,237,0.35)]'
                    : 'border border-slate-200/70 bg-slate-50/70 text-slate-700 hover:border-[#7C3AED]/40 hover:text-[#7C3AED] dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-3 flex flex-col gap-2 dark:border-white/10">
            {!user ? (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-slate-300 py-2.5 text-center text-xs font-bold text-[#0F172A] dark:border-white/20 dark:text-white"
                >
                  Sign In
                </Link>
                <Link
                  to="/login?mode=signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-[#7C3AED] py-2.5 text-center text-xs font-bold text-white shadow-[0_4px_14px_rgba(124,58,237,0.35)]"
                >
                  Join Community
                </Link>
              </div>
            ) : (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-xl border border-[#7C3AED]/30 bg-[#7C3AED]/10 px-3.5 py-2.5 text-xs font-bold text-[#7C3AED] dark:text-[#C4B5FD]"
                >
                  <span className="inline-flex items-center gap-2">
                    <LayoutDashboard className="h-4 w-4" />
                    My Dashboard
                  </span>
                  <span className="rounded-full bg-[#7C3AED] px-2 py-0.5 text-[11px] font-extrabold text-white">
                    {userRegCount}
                  </span>
                </Link>
                {role === 'admin' && (
                  <Link
                    to="/titan-vault-ctrl"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-xl border border-[#7C3AED]/30 bg-[#7C3AED]/10 px-3.5 py-2.5 text-xs font-bold text-[#7C3AED] dark:text-[#C4B5FD]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Control Vault
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    signOut();
                    navigate('/');
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-2.5 text-sm font-semibold text-red-700 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
