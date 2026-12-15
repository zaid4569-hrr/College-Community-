import { useRef, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePageScrollAnimations } from '../lib/gsap';
import { contactFormSchema } from '../lib/security';
import { dbService } from '../services/db';

export function ContactPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  usePageScrollAnimations(pageRef);
  const { csrfToken, refreshAll } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsed = contactFormSchema.safeParse({ name, email, phone, message });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your form details');
      return;
    }

    dbService.saveContactMessage(parsed.data, csrfToken);
    refreshAll();
    setSubmitted(true);
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <div ref={pageRef} className="mx-auto max-w-[1440px] lg:px-14 px-4 py-12 sm:px-6 lg:px-8">
      <div className="gsap-hero-item mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
          <Mail className="h-3.5 w-3.5" />
          Official Communication
        </span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#0F172A]">
          Contact{' '}
          <span className="font-[var(--font-serif)] italic font-normal text-[#7C3AED]">
            Us
          </span>
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Have a question, sponsorship inquiry, or hackathon idea? Our SRPCE team will
          get back to you promptly.
        </p>
      </div>

      <div className="gsap-reveal mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Send Us a Message */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-lg font-extrabold text-[#0F172A]">
              Send Us a Message
            </h2>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              SRPCE Registry
            </span>
          </div>

          {submitted && (
            <div
              role="status"
              className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-bold text-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Message received! Our coordinators can view it in the Admin Control Center.
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Deshmukh"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Your Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Your Message *
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we assist you with TitanHack 2026 or Innovative Titans?"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] py-3 text-sm font-bold text-[#C4B5FD] transition hover:bg-slate-800"
            >
              <Send className="h-4 w-4" />
              Send Message
            </button>
          </form>
        </div>

        {/* Our Location */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0F172A]">
            <MapPin className="h-5 w-5 text-[#7C3AED]" />
            Our Location
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Smt. Radhikatai Pandav College of Engineering (`srpce.ac.in`)
          </p>

          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <img
              src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=900&q=80"
              alt="SRPCE Nagpur Campus Map"
              className="h-52 w-full object-cover"
            />
          </div>

          <div className="mt-5 rounded-2xl border border-slate-200 bg-[#FAFAFA] p-4 text-xs">
            <p className="font-bold uppercase tracking-wider text-slate-500">
              Campus Address
            </p>
            <p className="mt-1.5 font-semibold text-[#0F172A]">
              Smt. Radhikatai Pandav College of Engineering
            </p>
            <p className="mt-0.5 text-slate-600">
              Besa-Pipla Road, Near Dighori Naka, Nagpur – 440034, Maharashtra, India.
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
              <span className="font-mono text-[11px] text-slate-500">
                innovativetitans@srpce.ac.in
              </span>
              <a
                href="https://maps.google.com/?q=Smt+Radhikatai+Pandav+College+of+Engineering+Nagpur"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[#7C3AED] hover:underline"
              >
                Open Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
