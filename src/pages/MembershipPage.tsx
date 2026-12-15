import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  BadgeCheck,
  Calculator,
  Gift,
  Layers,
  ShieldCheck,
  Sparkles,
  Sticker,
  Zap,
} from 'lucide-react';
import { MembershipCheckoutModal } from '../components/MembershipCheckoutModal';
import { useApp } from '../context/AppContext';
import { usePageScrollAnimations } from '../lib/gsap';

const PRO_PERKS = [
  {
    icon: Gift,
    title: 'Exclusive Titan Swags',
    desc: 'Official Innovative Titans welcome kit with limited-edition campus merch & lanyard.',
    value: '₹499 value',
  },
  {
    icon: Sticker,
    title: 'Laptop & Dev Stickers Pack',
    desc: 'Die-cut holographic SRPCE, TitanHack, and CyberSec vinyl stickers.',
    value: '₹199 value',
  },
  {
    icon: Sparkles,
    title: 'Free Paid Workshops',
    desc: 'Zero registration fee for Cloud, AI & Security bootcamps + priority seating.',
    value: '₹800+ value',
  },
  {
    icon: BadgeCheck,
    title: 'Verified Digital Titan ID',
    desc: 'Scannable QR membership pass, Verified Titan badge & 1:1 alumni mentorship.',
    value: 'All-Year Access',
  },
];

export function MembershipPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  usePageScrollAnimations(pageRef);
  const { user } = useApp();
  const navigate = useNavigate();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [workshopCount, setWorkshopCount] = useState(3);

  const estimatedTotalValue = workshopCount * 249 + 499 + 199;
  const netSavings = Math.max(0, estimatedTotalValue - 199);

  return (
    <div ref={pageRef} className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-8 lg:px-14">
      <div className="gsap-hero-item mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7C3AED]/25 bg-white/90 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#0F172A] shadow-2xs">
          <Award className="h-3.5 w-3.5 text-[#7C3AED]" />
          Annual Pass · Worth ₹1,400+ for ₹199
        </span>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-[#0F172A] sm:text-5xl dark:text-white">
          Unlock{' '}
          <span className="font-[var(--font-serif)] italic font-normal text-[#65A30D] dark:text-[#A3E635]">
            Titan Pro+
          </span>
        </h1>
        <p className="mt-3 text-sm text-slate-600 sm:text-base dark:text-slate-300">
          One pass for the entire academic year — free entry to paid SRPCE workshops,
          priority hackathon seats, exclusive campus swags, and your verified QR Titan ID.
        </p>
      </div>

      {/* Swag & Sticker Highlight Grid */}
      <div className="gsap-stagger-grid mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PRO_PERKS.map((perk) => {
          const Icon = perk.icon;
          return (
            <div
              key={perk.title}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-[#7C3AED]/40"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7C3AED] text-[#A3E635]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-[#A3E635]/25 px-2.5 py-0.5 text-[10px] font-extrabold text-[#3F6212] dark:text-[#A3E635]">
                    {perk.value}
                  </span>
                </div>
                <h2 className="mt-4 text-sm font-extrabold text-[#0F172A]">
                  {perk.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{perk.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Annual Savings Estimator */}
      <div className="gsap-reveal mx-auto mt-10 max-w-5xl rounded-3xl border border-[#7C3AED]/20 bg-white/90 p-6 shadow-sm backdrop-blur-xl sm:p-7">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          <div className="md:col-span-7">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#7C3AED]">
              <Calculator className="h-4 w-4" />
              Titan Pro+ Savings Calculator
            </div>
            <h2 className="mt-1 text-lg font-extrabold text-[#0F172A]">
              How many paid workshops or bootcamps will you attend this year?
            </h2>
            <div className="mt-4 flex items-center gap-4">
              <input
                type="range"
                min={1}
                max={6}
                value={workshopCount}
                onChange={(e) => setWorkshopCount(Number(e.target.value))}
                aria-label="Number of workshops per year"
                className="h-2 flex-1 cursor-pointer accent-[#7C3AED]"
              />
              <span className="rounded-xl bg-[#7C3AED] px-3 py-1 text-xs font-extrabold text-white">
                {workshopCount} {workshopCount === 1 ? 'Workshop' : 'Workshops'}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-[#0F172A] p-4 text-white md:col-span-5">
            <div>
              <p className="text-[11px] font-semibold text-slate-400">
                Total Perks + Swag Value: ₹{estimatedTotalValue}
              </p>
              <p className="mt-0.5 text-2xl font-black text-[#A3E635]">
                Save ₹{netSavings}/yr
              </p>
            </div>
            <Zap className="h-8 w-8 text-[#A3E635]" />
          </div>
        </div>
      </div>

      {/* Tier Comparison */}
      <div className="gsap-reveal mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">
        {/* Free Tier */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white/90 p-7">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#0F172A]">
                Free Community Tier
              </h3>
              <span className="rounded-full border border-slate-300 bg-slate-50 px-3 py-0.5 text-xs font-bold text-slate-700">
                ₹0 / year
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Standard access to open SRPCE tech talks, community updates, and event passes.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-700">
              <li className="flex items-center gap-2.5">
                <BadgeCheck className="h-4 w-4 shrink-0 text-slate-400" />
                Access to free workshops &amp; tech talks
              </li>
              <li className="flex items-center gap-2.5">
                <BadgeCheck className="h-4 w-4 shrink-0 text-slate-400" />
                Standard event registration &amp; QR confirmation pass
              </li>
              <li className="flex items-center gap-2.5">
                <BadgeCheck className="h-4 w-4 shrink-0 text-slate-400" />
                SRPCE community announcement feed
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => (user ? navigate('/dashboard') : navigate('/login?mode=signup'))}
            className="mt-8 w-full rounded-full border border-slate-300 bg-white py-3 text-sm font-bold text-[#0F172A] transition hover:border-[#7C3AED] hover:bg-slate-50"
          >
            {user ? 'Go to My Dashboard' : 'Join Free Community'}
          </button>
        </div>

        {/* Titan Pro+ */}
        <div className="relative flex flex-col justify-between rounded-3xl border-2 border-[#7C3AED] bg-[#0F172A] p-7 text-white shadow-2xl">
          <span className="absolute -top-3 right-6 rounded-full bg-[#A3E635] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0F172A]">
            Best Value · Swags Included
          </span>

          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-white">Titan Pro+ Pass</h3>
              <span className="rounded-full bg-white/10 px-3 py-0.5 text-xs font-bold text-[#A3E635]">
                ₹199 / year
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-300">
              Built for active student builders, hackathon squads, and campus innovators.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-100">
              <li className="flex items-center gap-2.5">
                <BadgeCheck className="h-4 w-4 shrink-0 text-[#A3E635]" />
                Exclusive Titan Swags &amp; Custom Sticker Pack
              </li>
              <li className="flex items-center gap-2.5">
                <BadgeCheck className="h-4 w-4 shrink-0 text-[#A3E635]" />
                Priority hackathon seating &amp; fast-track check-in
              </li>
              <li className="flex items-center gap-2.5">
                <BadgeCheck className="h-4 w-4 shrink-0 text-[#A3E635]" />
                Free entry to paid workshops &amp; bootcamps
              </li>
              <li className="flex items-center gap-2.5">
                <BadgeCheck className="h-4 w-4 shrink-0 text-[#A3E635]" />
                Verified Digital Titan ID Card + Alumni Mentorship
              </li>
            </ul>
          </div>

          {user?.membershipTier === 'pro' ? (
            <div className="mt-8 flex items-center justify-center gap-2 rounded-full bg-[#7C3AED]/20 py-3 text-sm font-bold text-[#A3E635]">
              <ShieldCheck className="h-4 w-4" />
              Titan Pro+ Active on Your Account
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (!user) {
                  navigate('/login?mode=signup');
                  return;
                }
                setCheckoutOpen(true);
              }}
              className="btn-animated mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#7C3AED] py-3 text-sm font-extrabold text-white shadow-[0_6px_22px_rgba(124,58,237,0.45)] transition hover:bg-[#6D28D9]"
            >
              <Layers className="h-4 w-4 text-[#A3E635]" />
              Upgrade to Titan Pro+ — ₹199
            </button>
          )}
        </div>
      </div>

      <MembershipCheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}
