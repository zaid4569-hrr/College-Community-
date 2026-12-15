import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Award, ExternalLink, Handshake, Sparkles } from 'lucide-react';
import { usePageScrollAnimations } from '../lib/gsap';

const SPONSOR_TIERS = [
  {
    tier: 'Title & Ecosystem Partners',
    items: [
      {
        name: 'CloudScale India',
        role: 'Title Hackathon Partner',
        perk: '₹25,000 Prize Pool & Cloud Credits',
        desc: 'Powering TitanHack 2026 infrastructure and mentoring student finalists.',
      },
      {
        name: 'DevForge Labs',
        role: 'Principal Tech Partner',
        perk: 'Internship Fast-Tracks & API Credits',
        desc: 'Supporting SRPCE full-stack and GenAI workshops throughout the semester.',
      },
    ],
  },
  {
    tier: 'Gold & Community Sponsors',
    items: [
      {
        name: 'CyberShield Sec',
        role: 'CTF Arena Partner',
        perk: 'TryHackMe Vouchers & Security Swag',
        desc: 'Hosting jeopardy CTF challenges and security career panels at SRPCE.',
      },
      {
        name: 'PixelCraft Studio',
        role: 'Design Sprint Partner',
        perk: 'Figma Pro Licenses & Portfolio Reviews',
        desc: 'Backing UI/UX Design Sprint winners and student product designers.',
      },
      {
        name: 'Nagpur Tech Collective',
        role: 'Community Partner',
        perk: 'Speaker Network & Meetup Access',
        desc: 'Connecting SRPCE students with Central India startup founders.',
      },
    ],
  },
];

export function SponsorsPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  usePageScrollAnimations(pageRef);

  return (
    <div ref={pageRef} className="mx-auto max-w-[1440px] lg:px-14 px-4 py-12 sm:px-6 lg:px-8">
      <div className="gsap-hero-item max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
          <Handshake className="h-3.5 w-3.5" />
          Partners &amp; Sponsors
        </span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#0F172A]">
          Backing SRPCE&apos;s{' '}
          <span className="font-[var(--font-serif)] italic font-normal text-[#7C3AED]">
            Student Builders
          </span>
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Innovative Titans partners with engineering teams, developer tool startups, and
          community organizations to fund hackathons, swags, and workshops.
        </p>
      </div>

      <div className="mt-12 space-y-12">
        {SPONSOR_TIERS.map((group) => (
          <section key={group.tier}>
            <h2 className="text-lg font-extrabold text-[#0F172A]">{group.tier}</h2>
            <div className="gsap-stagger-grid mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {group.items.map((sp) => (
                <article
                  key={sp.name}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-[#0F172A]/40"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F172A] text-sm font-extrabold text-[#C4B5FD]">
                        {sp.name.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-[#7C3AED]">
                        {sp.role}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-extrabold text-[#0F172A]">
                      {sp.name}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-emerald-700">
                      {sp.perk}
                    </p>
                    <p className="mt-2.5 text-sm text-slate-600">{sp.desc}</p>
                  </div>
                  <div className="mt-5 border-t border-slate-100 pt-3 text-xs font-semibold text-slate-500 flex items-center gap-1">
                    <Award className="h-3.5 w-3.5 text-[#7C3AED]" />
                    Official SRPCE Partner
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Become a Sponsor */}
      <div className="mt-14 rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
            <Sparkles className="h-3.5 w-3.5" />
            Partner With Us
          </p>
          <h3 className="mt-1.5 text-2xl font-extrabold text-[#0F172A]">
            Want to sponsor TitanHack or SRPCE Workshops?
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Reach 500+ engineering students, host branded tracks, and recruit top campus talent.
          </p>
        </div>
        <Link
          to="/contact"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#0F172A] px-6 py-3 text-sm font-bold text-[#C4B5FD] hover:bg-slate-800"
        >
          Request Sponsorship Deck
          <ExternalLink className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
