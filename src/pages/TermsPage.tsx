import { FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

export function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-xs backdrop-blur-xl">
        <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
          <FileText className="h-4 w-4" />
          Terms &amp; Conditions · SRPCE
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0F172A]">
          Innovative Titans Terms of Service
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Effective Date: December 2026 · Smt. Radhikatai Pandav College of Engineering (srpce.ac.in)
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-600">
          <section>
            <h2 className="text-base font-extrabold text-[#0F172A]">1. Eligibility &amp; Accounts</h2>
            <p className="mt-1">
              You must provide accurate registration details, be at least 18 years old (or have
              parent/guardian consent under India&apos;s DPDP Act 2023), and keep your login
              credentials confidential.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#0F172A]">2. Events, Hackathons &amp; IP</h2>
            <p className="mt-1">
              Teams retain intellectual property ownership of projects built during SRPCE
              hackathons unless otherwise stated for sponsored challenge tracks. Plagiarism,
              unauthorized scraping, or tampering with QR passes results in disqualification.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#0F172A]">3. Titan Pro+ Membership &amp; Refunds</h2>
            <p className="mt-1">
              Titan Pro+ is an annual campus community pass (₹199/year). Refund requests for
              duplicate charges or unfulfilled passes may be submitted within 7 days via{' '}
              <Link to="/contact" className="font-bold text-[#7C3AED] hover:underline">
                Contact Us
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#0F172A]">4. Governing Law</h2>
            <p className="mt-1">
              These terms are governed by the laws of India, with jurisdiction in Nagpur,
              Maharashtra. See our{' '}
              <Link to="/privacy" className="font-bold text-[#7C3AED] hover:underline">
                Privacy Policy
              </Link>{' '}
              for data handling details.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
