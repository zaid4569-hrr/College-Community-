import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-xs backdrop-blur-xl">
        <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
          <ShieldCheck className="h-4 w-4" />
          Privacy &amp; DPDP Compliance · SRPCE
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
              1. Personal Data Collected &amp; Purpose
            </h2>
            <p className="mt-1">
              We collect your full name, email address, +91 mobile number, academic branch,
              year, and event team details solely for SRPCE event check-in, QR passes,
              certificates, and community updates. Under India&apos;s Digital Personal Data
              Protection Act, 2023 (DPDP Act), users under 18 require parent/guardian consent.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#0F172A]">
              2. Fonts, Analytics &amp; Third-Party Processors
            </h2>
            <p className="mt-1">
              All UI fonts are self-hosted (no external Google Fonts IP requests). Firebase
              Authentication handles login and password hashing (salted scrypt), Supabase
              Postgres stores community profiles and registrations, and Vercel hosts the web
              app. Optional Firebase Analytics runs only if you click &quot;Accept Analytics&quot;
              (no session replay tools are used).
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#0F172A]">
              3. Retention, Your Rights &amp; Email Unsubscribe
            </h2>
            <p className="mt-1">
              Account data is retained while your SRPCE student profile is active. From{' '}
              <Link to="/dashboard?tab=profile" className="font-bold text-[#7C3AED] hover:underline">
                My Dashboard
              </Link>
              , you can edit your profile, export your data as JSON, or unsubscribe from
              broadcast emails at any time.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#0F172A]">
              4. Grievance Officer (DPDP Act)
            </h2>
            <p className="mt-1">
              For data deletion requests or privacy concerns, contact our Campus Grievance
              Desk at <strong>innovativetitans@srpce.ac.in</strong> or via{' '}
              <Link to="/contact" className="font-bold text-[#7C3AED] hover:underline">
                Contact Us
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
