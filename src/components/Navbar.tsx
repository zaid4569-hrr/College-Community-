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

export function Navbar() {
  const { user, role, registrations, signOut } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // Hide navbar on full-window /login page
  if (pathname === '/login') {
    return null;
  }

  const userRegCount = user
    ? registrations.filter((r) => r.userId === user.id).length
    : 0;

  const navLinkClass = (path: string) =>
    `rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
      pathname === path
        ? 'bg-[#0F172A] text-[#A3E635] font-semibold'
        : 'text-slate-700 hover:bg-slate-100 hover:text-[#0F172A]'
    }`;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Logo + SRPCE Badge */}
        <Link
          to="/"
          className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] rounded-lg"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-[#A3E635] font-extrabold text-sm tracking-tight shadow-xs">
            IT
          </div>
          <div className="flex flex-col">
            <span className="text-sm sm:text-base font-extrabold tracking-tight text-[#0F172A] leading-none">
              INNOVATIVE TITANS
            </span>
            <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635] ring-1 ring-[#0F172A]/20" />
              SRPCE · srpce.ac.in
            </span>
          </div>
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
          {!user ? (
            <>
              <Link
                to="/login"
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] transition hover:border-slate-400 hover:bg-slate-50"
              >
                Sign In
              </Link>
              <Link
                to="/login?mode=signup"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#A3E635]" aria-hidden="true" />
                Join Community
              </Link>
            </>
          ) : (
            <>
              {role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#7C3AED]/30 bg-[#7C3AED]/10 px-3.5 py-1.5 text-xs font-bold text-[#7C3AED] transition hover:bg-[#7C3AED]/15"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Admin Panel
                </Link>
              )}

              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1.5 pr-3.5 text-sm font-semibold text-[#0F172A] transition hover:border-slate-300 hover:bg-slate-50"
              >
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="h-7 w-7 rounded-full object-cover border border-slate-200"
                />
                <span>My Dashboard</span>
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#A3E635] px-1.5 text-[11px] font-extrabold text-[#0F172A]">
                  {userRegCount}
                </span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  signOut();
                  navigate('/');
                }}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-[#0F172A]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0F172A]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-1.5">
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
                className={`rounded-xl px-3 py-2 text-sm font-semibold ${
                  pathname === item.to
                    ? 'bg-[#0F172A] text-[#A3E635]'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-3 flex flex-col gap-2">
            {!user ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full rounded-full border border-slate-300 py-2.5 text-center text-sm font-semibold text-[#0F172A]"
                >
                  Sign In
                </Link>
                <Link
                  to="/login?mode=signup"
                  onClick={() => setMobileOpen(false)}
                  className="w-full rounded-full bg-[#0F172A] py-2.5 text-center text-sm font-semibold text-white"
                >
                  Join Community
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-[#0F172A]"
                >
                  <span className="inline-flex items-center gap-2">
                    <LayoutDashboard className="h-4 w-4" />
                    My Dashboard
                  </span>
                  <span className="rounded-full bg-[#A3E635] px-2 py-0.5 text-xs font-extrabold">
                    {userRegCount}
                  </span>
                </Link>
                {role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-xl border border-[#7C3AED]/30 bg-[#7C3AED]/10 px-3.5 py-2.5 text-sm font-bold text-[#7C3AED]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin Panel
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    signOut();
                    navigate('/');
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-2.5 text-sm font-semibold text-red-700"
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
