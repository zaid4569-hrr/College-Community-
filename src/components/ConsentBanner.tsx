import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { ANALYTICS_CONSENT_KEY, enableAnalyticsIfConsented } from '../lib/firebase';

export function ConsentBanner() {
  const [choice, setChoice] = useState<string | null>(() => {
    if (typeof window === 'undefined') return 'essential';
    return localStorage.getItem(ANALYTICS_CONSENT_KEY);
  });

  if (choice) return null;

  const acceptAll = () => {
    localStorage.setItem(ANALYTICS_CONSENT_KEY, 'granted');
    setChoice('granted');
    enableAnalyticsIfConsented();
  };

  const essentialOnly = () => {
    localStorage.setItem(ANALYTICS_CONSENT_KEY, 'denied');
    setChoice('denied');
  };

  return (
    <div
      role="region"
      aria-label="Privacy and cookie preferences"
      className="no-print fixed bottom-20 right-4 z-40 max-w-sm rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-2xl backdrop-blur-xl lg:bottom-5 dark:border-white/15 dark:bg-[#111624]/95"
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED] dark:text-[#A3E635]" />
        <div className="text-xs text-slate-600 dark:text-slate-300">
          <p className="font-bold text-[#0F172A] dark:text-white">
            Privacy &amp; Analytics Preferences
          </p>
          <p className="mt-1 leading-relaxed">
            We use essential browser storage for your session and optional Firebase
            Analytics (no session replay). See our{' '}
            <Link to="/privacy" className="font-bold text-[#7C3AED] hover:underline dark:text-[#A3E635]">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={essentialOnly}
              className="rounded-full border border-slate-300 px-3 py-1.5 text-[11px] font-bold text-[#0F172A] transition hover:bg-slate-50 dark:border-white/20 dark:text-white dark:hover:bg-white/10"
            >
              Essential Only
            </button>
            <button
              type="button"
              onClick={acceptAll}
              className="rounded-full bg-[#7C3AED] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#6D28D9]"
            >
              Accept Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
