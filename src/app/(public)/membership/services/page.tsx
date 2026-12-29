import type { Metadata } from 'next';
import Link from 'next/link';
import { ScrollReveal } from '@/components/public/ScrollReveal';

export const metadata: Metadata = {
  title: 'Member Services & Privileges — Film Association of Bhutan',
  description:
    'Explore official benefits, welfare schemes, endorsement letters, festival accreditation, and directory privileges for registered members of the Film Association of Bhutan.',
};

const SERVICES = [
  {
    title: 'Official Verification & Endorsement Letters',
    desc: 'Issuance of official FAB membership certificates, shoot location recommendation letters, and visa/festival travel endorsements.',
  },
  {
    title: 'BMDB & Hire Talent Directory Listing',
    desc: 'Public verified profile in the Bhutan Movie Database and direct booking inquiries from production houses, corporates, and government agencies.',
  },
  {
    title: 'National Film Awards & Festival Eligibility',
    desc: 'Eligibility to submit works for the Annual National Film Awards, regional film showcases, and international festival delegations.',
  },
  {
    title: 'Workshops, Masterclasses & Training',
    desc: 'Priority access to technical training in cinematography, screenwriting, editing, sound design, and film production management.',
  },
  {
    title: 'Contract Mediation & Grievance Support',
    desc: 'Confidential dispute resolution and professional mediation for remuneration, copyright, or workplace agreements.',
  },
  {
    title: 'Member Welfare & Emergency Support',
    desc: 'Access to FAB’s community solidarity fund and institutional support during medical emergencies or bereavement.',
  },
];

export default function MemberServicesPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      <div className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Benefits &amp; Institutional Support
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
          Member Services &amp; Privileges
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
          Active members of the Film Association of Bhutan receive institutional representation, professional visibility, and welfare support.
        </p>

        {/* Sub-navigation */}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/membership/apply"
            className="rounded-lg bg-[#F3F4F7] px-3.5 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12]"
          >
            Apply / Renew
          </Link>
          <Link
            href="/membership/directory"
            className="rounded-lg bg-[#F3F4F7] px-3.5 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12]"
          >
            Registered Member List
          </Link>
          <Link
            href="/membership/services"
            className="rounded-lg bg-[#2C1A12] px-3.5 py-2 text-xs font-bold text-white"
          >
            Member Services
          </Link>
          <Link
            href="/membership/grievance"
            className="rounded-lg bg-[#F3F4F7] px-3.5 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12]"
          >
            Grievance Redressal
          </Link>
          <Link
            href="/membership/guide"
            className="rounded-lg bg-[#F3F4F7] px-3.5 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12]"
          >
            Membership Guide &amp; TOR
          </Link>
        </div>
      </div>

      {/* Services Grid */}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((srv, idx) => (
          <ScrollReveal key={srv.title} delayMs={(idx % 3) * 60}>
            <div className="fab-card-hover flex h-full flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
              <div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF6FF] font-[family-name:var(--font-oswald)] text-sm font-bold text-[#B45309]">
                  0{idx + 1}
                </span>
                <h2 className="mt-4 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-[#2C1A12]">
                  {srv.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  {srv.desc}
                </p>
              </div>
            </div>
          </ScrollReveal>
        ))}
      </div>

      {/* CTA Banner */}
      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-amber-500/30 bg-[#2C1A12] p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-white">
            Ready to Join or Renew Your Membership?
          </h2>
          <p className="mt-1 text-sm text-amber-100/80">
            Submit your application online or review our fee tiers and Terms of Reference.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/membership/apply"
            className="rounded-lg bg-[#B45309] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#D97706]"
          >
            Apply / Renew Online →
          </Link>
          <Link
            href="/membership/guide"
            className="rounded-lg border border-amber-300/30 bg-white/5 px-5 py-2.5 text-sm font-semibold text-amber-200 transition hover:bg-white/10"
          >
            View Fee Schedule
          </Link>
        </div>
      </div>
    </div>
  );
}
