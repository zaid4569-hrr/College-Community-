import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  GraduationCap,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { usePageScrollAnimations } from '../lib/gsap';

const LEADERSHIP = [
  {
    name: 'Dr. Rameshwar Pandav',
    role: 'Director · SRPCE',
    subtitle: 'Visionary Leadership & Academic Excellence',
    bio: 'Championing industry-ready engineering education, research incubators, and student entrepreneurship across SRPCE Nagpur.',
    avatar:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
  },
  {
    name: 'Dr. Sunita Deshmukh',
    role: 'Principal · SRPCE',
    subtitle: 'Campus Innovation & R&D Patron',
    bio: 'Empowering student-led technical chapters, national hackathon teams, and interdisciplinary engineering labs at srpce.ac.in.',
    avatar:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
  },
  {
    name: 'Prof. Rajeshwari Deshpande',
    role: 'Faculty Coordinator · Innovative Titans',
    subtitle: 'CSE Department · AI & Mentorship',
    bio: 'Mentoring student coordinators, overseeing TitanHack operations, and connecting student builders with alumni engineers.',
    avatar:
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
  },
  {
    name: 'Prof. Sameer Wagh',
    role: 'Technical Advisor · Board Member',
    subtitle: 'IT Department · Cloud & Systems',
    bio: 'Guiding Smart India Hackathon squads, cloud architecture workshops, and campus open-source initiatives.',
    avatar:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80',
  },
];

export function AboutPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  usePageScrollAnimations(pageRef);

  return (
    <div ref={pageRef} className="mx-auto max-w-[1440px] lg:px-14 px-4 py-12 sm:px-6 lg:px-8">
      {/* Welcome to SRPCE Hero Banner */}
      <section className="gsap-hero-item overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-6">
            <div className="flex items-center gap-3">
              <img
                src="/images/srpce-logo.png"
                alt="SRPCE Crest"
                className="h-11 w-11 rounded-xl object-contain bg-white p-1 shadow-xs"
              />
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                <Building2 className="h-3.5 w-3.5" />
                Welcome to SRPCE
              </span>
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl">
              Smt. Radhikatai Pandav College of{' '}
              <span className="font-[var(--font-serif)] italic font-normal text-[#7C3AED]">
                Engineering
              </span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Located in Nagpur (`srpce.ac.in`), SRPCE is dedicated to nurturing curious
              engineers, researchers, and product builders. **Innovative Titans** is our
              official student-led tech and innovation community bridging classroom theory
              with 24-hour hackathons, cloud bootcamps, cybersecurity CTFs, and real-world
              shipping.
            </p>

            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl border border-slate-200 bg-[#FAFAFA] p-3">
                <p className="text-lg font-extrabold text-[#0F172A]">NAAC</p>
                <p className="text-[11px] font-medium text-slate-500">Accredited Campus</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-[#FAFAFA] p-3">
                <p className="text-lg font-extrabold text-[#0F172A]">500+</p>
                <p className="text-[11px] font-medium text-slate-500">Active Titans</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-[#FAFAFA] p-3">
                <p className="text-lg font-extrabold text-[#7C3AED]">6+</p>
                <p className="text-[11px] font-medium text-slate-500">Tech Guilds</p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/events"
                className="btn-animated inline-flex items-center gap-2 rounded-full bg-[#7C3AED] px-6 py-3 text-sm font-bold text-white shadow-[0_4px_16px_rgba(124,58,237,0.35)] transition hover:bg-[#6D28D9]"
              >
                Explore Events
                <ArrowRight className="h-4 w-4 text-[#A3E635]" />
              </Link>
              <Link
                to="/team"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-[#0F172A] transition hover:bg-slate-50"
              >
                <Users className="h-4 w-4 text-[#7C3AED]" />
                Community &amp; Team
              </Link>
            </div>
          </div>

          <div className="relative min-h-[300px] lg:col-span-6">
            <img
              src="/images/srpce-campus.jpg"
              alt="Smt. Radhikatai Pandav College of Engineering Campus"
              className="h-full w-full object-cover"
            />
            <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/25 bg-[#0F172A]/80 p-4 text-white backdrop-blur-md">
              <p className="flex items-center gap-2 text-xs font-bold text-[#C4B5FD]">
                <MapPin className="h-3.5 w-3.5" />
                SRPCE Campus · Besa-Pipla Road, Nagpur
              </p>
              <p className="mt-1 text-xs text-slate-200">
                Home to the Innovation Lab, Auditorium Block A, and Cyber Security Cell.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Director, Principal & Board Members */}
      <section className="mt-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0F172A]">
              <GraduationCap className="h-3.5 w-3.5 text-[#7C3AED]" />
              Governance &amp; Advisory
            </span>
            <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#0F172A]">
              Director, Principal &amp;{' '}
              <span className="font-[var(--font-serif)] italic font-normal text-[#7C3AED]">
                Board Members
              </span>
            </h2>
          </div>

          <Link
            to="/team"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#7C3AED] hover:underline"
          >
            View Student Core Leads →
          </Link>
        </div>

        <div className="gsap-stagger-grid mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {LEADERSHIP.map((leader) => (
            <article
              key={leader.name}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-[#0F172A]/35"
            >
              <img
                src={leader.avatar}
                alt={leader.name}
                className="h-16 w-16 rounded-2xl border border-slate-200 object-cover"
              />
              <h3 className="mt-4 text-base font-extrabold text-[#0F172A]">
                {leader.name}
              </h3>
              <p className="text-xs font-bold text-[#7C3AED]">{leader.role}</p>
              <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                {leader.subtitle}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">{leader.bio}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mt-16 rounded-3xl border border-[#0F172A] bg-[#0F172A] p-8 text-white sm:p-10">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C4B5FD]">
              <ShieldCheck className="h-4 w-4" />
              Get Involved at SRPCE
            </p>
            <h3 className="mt-2 text-2xl font-extrabold">
              Ready to build with Innovative Titans?
            </h3>
            <p className="mt-1 text-sm text-slate-300">
              Grab your Titan Pro+ pass for exclusive swags, stickers, and free workshops.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/membership"
              className="inline-flex items-center gap-2 rounded-full bg-[#7C3AED] px-5 py-2.5 text-sm font-extrabold text-white"
            >
              <Award className="h-4 w-4" />
              Titan Pro+ Pass
            </Link>
            <Link
              to="/events"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10"
            >
              Browse Events
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
