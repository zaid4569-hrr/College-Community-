import { useMemo, useRef, useState } from 'react';
import { BadgeCheck, ExternalLink, Github, Linkedin, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePageScrollAnimations } from '../lib/gsap';
import type { MemberGroup } from '../types';

const MEMBER_FILTERS: Array<'All' | MemberGroup> = [
  'All',
  'Faculty Coordinator',
  'Core Committee Lead',
  'Verified Community Member',
];

export function TeamPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  usePageScrollAnimations(pageRef);
  const { communityMembers } = useApp();
  const [memberFilter, setMemberFilter] = useState<'All' | MemberGroup>('All');

  const filteredMembers = useMemo(() => {
    if (memberFilter === 'All') return communityMembers;
    return communityMembers.filter((m) => m.group === memberFilter);
  }, [communityMembers, memberFilter]);

  return (
    <div ref={pageRef} className="mx-auto max-w-[1440px] lg:px-14 px-4 py-12 sm:px-6 lg:px-8">
      <div className="gsap-hero-item flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0F172A]">
            <Users className="h-3.5 w-3.5 text-[#7C3AED]" aria-hidden="true" />
            People of SRPCE
          </span>
          <h1 className="mt-2.5 text-4xl font-extrabold tracking-tight text-[#0F172A]">
            Team &amp;{' '}
            <span className="font-[var(--font-serif)] italic font-normal text-[#7C3AED]">
              Community Directory
            </span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Faculty coordinators, core committee leads, and verified Titans driving tech at
            srpce.ac.in.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {MEMBER_FILTERS.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => setMemberFilter(group)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                memberFilter === group
                  ? 'border-[#0F172A] bg-[#0F172A] text-[#C4B5FD]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              {group === 'All' ? 'All Members' : `${group}s`}
            </button>
          ))}
        </div>
      </div>

      <div className="gsap-stagger-grid mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {filteredMembers.map((member) => (
          <article
            key={member.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#0F172A]/35"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <img
                  src={member.avatarUrl}
                  alt={member.fullName}
                  className="h-14 w-14 rounded-2xl border border-slate-200 object-cover"
                />
                {member.isVerifiedTitan && (
                  <span
                    title="Verified Titan Member"
                    className="inline-flex items-center gap-1 rounded-full bg-[#7C3AED]/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#0F172A]"
                  >
                    <BadgeCheck className="h-3 w-3 text-emerald-700" />
                    Verified Titan
                  </span>
                )}
              </div>

              <h2 className="mt-3.5 text-base font-extrabold text-[#0F172A]">
                {member.fullName}
              </h2>
              <p className="text-xs font-semibold text-[#7C3AED]">{member.roleTitle}</p>
              <p className="mt-0.5 text-xs text-slate-500">{member.yearAndBranch}</p>

              <span className="mt-2.5 inline-block rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                {member.domain}
              </span>

              <p className="mt-3 text-xs leading-relaxed text-slate-600">{member.bio}</p>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-[11px] font-medium text-slate-400">
                {member.group}
              </span>
              <div className="flex items-center gap-2">
                {member.githubUrl && (
                  <a
                    href={member.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${member.fullName} GitHub`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
                  >
                    <Github className="h-4 w-4" />
                  </a>
                )}
                {member.linkedinUrl && (
                  <a
                    href={member.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${member.fullName} LinkedIn`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                )}
                {!member.githubUrl && !member.linkedinUrl && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <ExternalLink className="h-3 w-3" /> SRPCE
                  </span>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
