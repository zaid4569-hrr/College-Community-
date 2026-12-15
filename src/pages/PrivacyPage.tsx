import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-xs backdrop-blur-xl">
        <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
          <ShieldCheck className="h-4 w-4" />
          Privacy &amp; Security Policy · SRPCE
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0F172A]">
          Innovative Titans Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Effective Date: December 2026 · Smt. Radhikatai Pandav College of Engineering (srpce.ac.in)
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-600">
          <section>
            <h2 className="text-base font-extrabold text-[#0F172A]">
              1. Information We Collect
            </h2>
            <p className="mt-1">
              When you sign up or register for SRPCE campus hackathons and workshops, we collect
              your full name, email address, +91 mobile number, academic branch, year, and
              optional team member details solely for event coordination, digital QR passes,
              and certificates.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#0F172A]">
              2. Authentication &amp; Data Protection
            </h2>
            <p className="mt-1">
              User authentication is protected by Firebase Authentication (including Google OAuth
              and email verification), while member profiles and event passes are stored in
              Supabase Postgres with strict input sanitization against XSS and SQL injection,
              CSRF session tokens, and client/server rate limiting.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#0F172A]">
              3. Campus Communications &amp; Your Rights
            </h2>
            <p className="mt-1">
              We never sell or share student data with third-party advertisers. You can edit your
              profile anytime from your Dashboard or request account removal via the{' '}
              <Link to="/contact" className="font-bold text-[#7C3AED] hover:underline">
                Contact Us
              </Link>{' '}
              page.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
