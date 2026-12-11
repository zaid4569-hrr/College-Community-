import { Link, useLocation } from 'react-router-dom';
import { Mail, MapPin, ShieldCheck } from 'lucide-react';

export function Footer() {
  const { pathname } = useLocation();
  if (pathname === '/login') return null;

  return (
    <footer id="footer" className="no-print border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F172A] text-[#A3E635] font-extrabold text-xs">
                IT
              </div>
              <span className="text-base font-extrabold tracking-tight text-[#0F172A]">
                INNOVATIVE TITANS
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm text-slate-600">
              Official student tech &amp; innovation community of Smt. Radhikatai Pandav
              College of Engineering (srpce.ac.in), Nagpur.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <p className="font-bold text-[#0F172A]">Explore</p>
              <ul className="space-y-1.5 text-slate-600">
                <li>
                  <Link to="/about" className="hover:text-[#0F172A]">
                    About SRPCE
                  </Link>
                </li>
                <li>
                  <Link to="/events" className="hover:text-[#0F172A]">
                    Events &amp; Hackathons
                  </Link>
                </li>
                <li>
                  <Link to="/membership" className="hover:text-[#0F172A]">
                    Titan Pro+
                  </Link>
                </li>
                <li>
                  <Link to="/sponsors" className="hover:text-[#0F172A]">
                    Sponsors
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-2">
              <p className="font-bold text-[#0F172A]">Community</p>
              <ul className="space-y-1.5 text-slate-600">
                <li>
                  <Link to="/gallery" className="hover:text-[#0F172A]">
                    Gallery
                  </Link>
                </li>
                <li>
                  <Link to="/team" className="hover:text-[#0F172A]">
                    Team &amp; Directory
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#0F172A]">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="hover:text-[#0F172A]">
                    My Dashboard
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="space-y-2.5 text-sm text-slate-600">
            <p className="font-bold text-[#0F172A]">Campus &amp; Contact</p>
            <p className="flex items-start gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-[#7C3AED] mt-0.5" />
              <span>SRPCE Campus, Besa-Pipla Road, Nagpur · srpce.ac.in</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-[#7C3AED]" />
              <span>innovativetitans@srpce.ac.in</span>
            </p>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              RBAC &amp; Zod Input Hardened
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Innovative Titans · SRPCE. Built for student builders.</p>
          <p>srpce.ac.in · Community Portal v1.1</p>
        </div>
      </div>
    </footer>
  );
}
