import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  BadgeCheck,
  Gift,
  Layers,
  ShieldCheck,
  Sparkles,
  Sticker,
} from 'lucide-react';
import { MembershipCheckoutModal } from '../components/MembershipCheckoutModal';
import { useApp } from '../context/AppContext';
import { usePageScrollAnimations } from '../lib/gsap';

const PRO_PERKS = [
  {
    icon: Gift,
    title: 'Exclusive Titan Swags',
    desc: 'Official Innovative Titans welcome kit with limited-edition campus merch.',
  },
  {
    icon: Sticker,
    title: 'Laptop & Dev Stickers Pack',
    desc: 'Die-cut holographic SRPCE, Hackathon, and CyberSec sticker pack.',
  },
  {
    icon: Sparkles,
    title: 'Free Entry to Paid Workshops',
    desc: 'Zero registration fee for paid bootcamps and priority seating at TitanHack.',
  },
  {
    icon: BadgeCheck,
    title: 'Verified Digital Titan ID',
    desc: 'Scannable QR membership pass + Verified Titan badge in the community.',
  },
];

export function MembershipPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  usePageScrollAnimations(pageRef);
  const { user } = useApp();
  const navigate = useNavigate();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  return (
    <div ref={pageRef} className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="gsap-hero-item mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0F172A]">
          <Award className="h-3.5 w-3.5 text-[#7C3AED]" />
          Annual Membership
        </span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl">
          Unlock{' '}
          <span className="font-[var(--font-serif)] italic font-normal text-[#7C3AED]">
            Titan Pro+
          </span>
        </h1>
        <p className="mt-3 text-sm text-slate-600 sm:text-base">
          Get exclusive swags, custom stickers, priority hackathon seating, free paid
          workshops, and your verified SRPCE digital Titan ID.
        </p>
      </div>

      {/* Swag & Sticker Highlight Grid */}
      <div className="gsap-stagger-grid mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PRO_PERKS.map((perk) => {
          const Icon = perk.icon;
          return (
            <div
              key={perk.title}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F172A] text-[#C4B5FD]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-3.5 text-sm font-extrabold text-[#0F172A]">
                {perk.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{perk.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Tier Comparison */}
      <div className="gsap-reveal mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
        {/* Free Tier */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7">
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
            className="mt-8 w-full rounded-full border border-slate-300 bg-white py-3 text-sm font-bold text-[#0F172A] transition hover:bg-slate-50"
          >
            {user ? 'Go to My Dashboard' : 'Join Free Community'}
          </button>
        </div>

        {/* Titan Pro+ */}
        <div className="relative flex flex-col justify-between rounded-3xl border-2 border-[#0F172A] bg-[#0F172A] p-7 text-white shadow-xl">
          <span className="absolute -top-3 right-6 rounded-full bg-[#7C3AED] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
            Titan Pro+ · Swags Included
          </span>

          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-white">Titan Pro+ Pass</h3>
              <span className="rounded-full bg-white/10 px-3 py-0.5 text-xs font-bold text-[#C4B5FD]">
                ₹199 / year
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-300">
              Built for active student builders, hackathon squads, and campus innovators.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-100">
              <li className="flex items-center gap-2.5">
                <BadgeCheck className="h-4 w-4 shrink-0 text-[#C4B5FD]" />
                Exclusive Titan Swags &amp; Custom Sticker Pack
              </li>
              <li className="flex items-center gap-2.5">
                <BadgeCheck className="h-4 w-4 shrink-0 text-[#C4B5FD]" />
                Priority hackathon seating &amp; fast-track check-in
              </li>
              <li className="flex items-center gap-2.5">
                <BadgeCheck className="h-4 w-4 shrink-0 text-[#C4B5FD]" />
                Free entry to paid workshops &amp; bootcamps
              </li>
              <li className="flex items-center gap-2.5">
                <BadgeCheck className="h-4 w-4 shrink-0 text-[#C4B5FD]" />
                Verified Digital Titan ID Card + Alumni Mentorship
              </li>
            </ul>
          </div>

          {user?.membershipTier === 'pro' ? (
            <div className="mt-8 flex items-center justify-center gap-2 rounded-full bg-[#7C3AED]/15 py-3 text-sm font-bold text-[#C4B5FD]">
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
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#7C3AED] py-3 text-sm font-extrabold text-white transition hover:bg-[#6D28D9]"
            >
              <Layers className="h-4 w-4" />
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
