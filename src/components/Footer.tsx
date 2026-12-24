import { Link, useLocation } from 'react-router-dom';
import { Mail, MapPin, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { FrameGlassArcs } from './FrameGlassArcs';

export function Footer() {
  const { pathname } = useLocation();
  if (pathname === '/login') return null;

  return (
    <div id="footer" className="no-print relative z-10 mt-16">
      {/* Frame.io Fan Arc Horizon Band with breathing space above footer */}
      <FrameGlassArcs position="bottom-footer" />

      <footer className="border-t border-slate-200/80 bg-white transition-colors dark:border-white/10 dark:bg-[#080C17]">
        <div className="mx-auto max-w-[1440px] lg:px-14 px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <Link to="/" aria-label="Go to Innovative Titans Home" className="inline-block">
                <BrandLogo variant="auto" />
              </Link>
              <p className="mt-3 max-w-sm text-sm text-slate-600 dark:text-slate-400">
                Official student tech &amp; innovation community of Smt. Radhikatai Pandav
                College of Engineering (srpce.ac.in), Nagpur.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <p className="font-bold text-[#0F172A] dark:text-white">Explore</p>
                <ul className="space-y-1.5 text-slate-600 dark:text-slate-400">
                  <li>
                    <Link to="/about" className="hover:text-[#7C3AED] dark:hover:text-[#A78BFA]">
                      About SRPCE
                    </Link>
                  </li>
                  <li>
                    <Link to="/events" className="hover:text-[#7C3AED] dark:hover:text-[#A78BFA]">
                      Events &amp; Hackathons
                    </Link>
                  </li>
                  <li>
                    <Link to="/membership" className="hover:text-[#7C3AED] dark:hover:text-[#A78BFA]">
                      Titan Pro+
                    </Link>
                  </li>
                  <li>
                    <Link to="/sponsors" className="hover:text-[#7C3AED] dark:hover:text-[#A78BFA]">
                      Sponsors
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="space-y-2">
                <p className="font-bold text-[#0F172A] dark:text-white">Community</p>
                <ul className="space-y-1.5 text-slate-600 dark:text-slate-400">
                  <li>
                    <Link to="/gallery" className="hover:text-[#7C3AED] dark:hover:text-[#A78BFA]">
                      Gallery
                    </Link>
                  </li>
                  <li>
                    <Link to="/team" className="hover:text-[#7C3AED] dark:hover:text-[#A78BFA]">
                      Team &amp; Directory
                    </Link>
                  </li>
                  <li>
                    <Link to="/contact" className="hover:text-[#7C3AED] dark:hover:text-[#A78BFA]">
                      Contact Us
                    </Link>
                  </li>
                  <li>
                    <Link to="/dashboard" className="hover:text-[#7C3AED] dark:hover:text-[#A78BFA]">
                      My Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link to="/privacy" className="hover:text-[#7C3AED] dark:hover:text-[#A78BFA]">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link to="/terms" className="hover:text-[#7C3AED] dark:hover:text-[#A78BFA]">
                      Terms &amp; Conditions
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <p className="font-bold text-[#0F172A] dark:text-white">Campus &amp; Contact</p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]" />
                <span>SRPCE Campus, Besa-Pipla Road, Nagpur · srpce.ac.in</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#7C3AED]" />
                <span>innovativetitans@srpce.ac.in</span>
              </p>
              <p className="inline-flex items-center gap-1.5 rounded-full border border-[#7C3AED]/25 bg-[#7C3AED]/10 px-2.5 py-1 text-xs font-semibold text-[#7C3AED] dark:text-[#C4B5FD]">
                <ShieldCheck className="h-3.5 w-3.5" />
                RBAC &amp; Zod Input Hardened
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row dark:border-white/10 dark:text-slate-400">
            <p>© {new Date().getFullYear()} Innovative Titans · SRPCE. Built for student builders.</p>
            <p>srpce.ac.in · Community Portal</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
