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
    code: '01',
    tag: 'Official Credentials',
    title: 'Official Verification & Endorsement Letters',
    desc: 'Issuance of official FAB membership certificates, shoot location recommendation letters, and visa or festival travel endorsements.',
    ctaLabel: 'Verify Member ID',
    ctaHref: '/membership/directory',
    topBar: 'bg-gradient-to-r from-[#B45309] to-[#F59E0B]',
    cardTint: 'border-amber-200/80 bg-gradient-to-br from-amber-50/60 via-white to-white hover:border-amber-400',
    badgeClass: 'bg-amber-100 text-[#9A3412] ring-1 ring-amber-300/70',
    linkClass: 'text-[#B45309] hover:text-[#78350F]',
    iconPath:
      'M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z',
  },
  {
    code: '02',
    tag: 'Career & Visibility',
    title: 'BMDB & Hire Talent Directory Listing',
    desc: 'Public verified profile in the Bhutan Movie Database and direct booking inquiries from production houses, corporates, and government agencies.',
    ctaLabel: 'Explore Talent Directory',
    ctaHref: '/professionals',
    topBar: 'bg-gradient-to-r from-[#991B1B] to-[#DC2626]',
    cardTint: 'border-red-200/80 bg-gradient-to-br from-red-50/50 via-white to-white hover:border-red-400',
    badgeClass: 'bg-red-100 text-[#991B1B] ring-1 ring-red-300/70',
    linkClass: 'text-[#991B1B] hover:text-[#7F1D1D]',
    iconPath:
      'M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z',
  },
  {
    code: '03',
    tag: 'Recognition & Festivals',
    title: 'National Film Awards & Festival Eligibility',
    desc: 'Eligibility to submit works for the Annual National Film Awards, regional film showcases, and international festival delegations.',
    ctaLabel: 'View Announcements',
    ctaHref: '/news',
    topBar: 'bg-gradient-to-r from-[#1E40AF] to-[#2563EB]',
    cardTint: 'border-blue-200/80 bg-gradient-to-br from-blue-50/50 via-white to-white hover:border-blue-400',
    badgeClass: 'bg-blue-100 text-[#1E40AF] ring-1 ring-blue-300/70',
    linkClass: 'text-[#1E40AF] hover:text-[#1E3A8A]',
    iconPath:
      'M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0',
  },
  {
    code: '04',
    tag: 'Skill Development',
    title: 'Workshops, Masterclasses & Training',
    desc: 'Priority access to technical training in cinematography, screenwriting, editing, sound design, and film production management.',
    ctaLabel: 'Download Forms & Guides',
    ctaHref: '/downloads',
    topBar: 'bg-gradient-to-r from-[#065F46] to-[#059669]',
    cardTint: 'border-emerald-200/80 bg-gradient-to-br from-emerald-50/50 via-white to-white hover:border-emerald-400',
    badgeClass: 'bg-emerald-100 text-[#065F46] ring-1 ring-emerald-300/70',
    linkClass: 'text-[#065F46] hover:text-[#064E3B]',
    iconPath:
      'M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5',
  },
  {
    code: '05',
    tag: 'Rights & Protection',
    title: 'Contract Mediation & Grievance Support',
    desc: 'Confidential dispute resolution and professional mediation for remuneration, copyright, or workplace agreements.',
    ctaLabel: 'File Grievance / Mediation',
    ctaHref: '/membership/grievance',
    topBar: 'bg-gradient-to-r from-[#9A3412] to-[#EA580C]',
    cardTint: 'border-orange-200/80 bg-gradient-to-br from-orange-50/50 via-white to-white hover:border-orange-400',
    badgeClass: 'bg-orange-100 text-[#9A3412] ring-1 ring-orange-300/70',
    linkClass: 'text-[#9A3412] hover:text-[#7C2D12]',
    iconPath:
      'M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0012 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.988 5.988 0 01-2.031.352 5.988 5.988 0 01-2.031-.352c-.483-.174-.711-.703-.59-1.202L18.75 4.971zm-16.5.52c.99-.203 1.99-.377 3-.52m0 0l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 01-2.031.352 5.989 5.989 0 01-2.031-.352c-.483-.174-.711-.703-.59-1.202L5.25 4.971z',
  },
  {
    code: '06',
    tag: 'Community Solidarity',
    title: 'Member Welfare & Emergency Support',
    desc: 'Access to FAB’s community solidarity fund and institutional support during medical emergencies or bereavement.',
    ctaLabel: 'Read Membership TOR',
    ctaHref: '/membership/guide',
    topBar: 'bg-gradient-to-r from-[#6B21A8] to-[#9333EA]',
    cardTint: 'border-purple-200/80 bg-gradient-to-br from-purple-50/50 via-white to-white hover:border-purple-400',
    badgeClass: 'bg-purple-100 text-[#6B21A8] ring-1 ring-purple-300/70',
    linkClass: 'text-[#6B21A8] hover:text-[#581C87]',
    iconPath:
      'M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z',
  },
];
export default function MemberServicesPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Member Services & Privileges — Film Association of Bhutan',
    itemListElement: SERVICES.map((srv, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: srv.title,
      description: srv.desc,
    })),
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Clean Pill-Free Header with Breadcrumb & Quick Links */}
      <div className="border-b border-zinc-200 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-semibold text-zinc-500"
          >
            <Link href="/" className="hover:text-[#2C1A12]">
              Home
            </Link>
            <span>/</span>
            <Link href="/membership/directory" className="hover:text-[#2C1A12]">
              Membership
            </Link>
            <span>/</span>
            <span className="font-bold uppercase tracking-wider text-[#B45309]">
              Member Services
            </span>
          </nav>

          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link
              href="/membership/directory"
              className="text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-[#B45309]"
            >
              Registered Member List
            </Link>
            <span className="text-zinc-300">|</span>
            <Link
              href="/membership/apply"
              className="text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-[#B45309]"
            >
              New Registration
            </Link>
          </div>
        </div>

        <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
              Member Services &amp; Privileges
            </h1>
            <p className="mt-1.5 max-w-2xl text-xs text-zinc-600 sm:text-base">
              Active members of the Film Association of Bhutan receive institutional representation, professional visibility, and welfare support.
            </p>
          </div>

          <Link
            href="/membership/apply"
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#B45309] px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-[#D97706] sm:text-sm"
          >
            Apply / Renew Membership &rarr;
          </Link>
        </div>
      </div>

      {/* Multicolor Privilege Cards Grid */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((srv, idx) => (
          <ScrollReveal key={srv.title} delayMs={(idx % 3) * 60}>
            <article
              className={`fab-card-hover group flex h-full flex-col justify-between overflow-hidden rounded-2xl border shadow-2xs transition duration-200 hover:shadow-md ${srv.cardTint}`}
            >
              <div>
                {/* Distinct Color Top Accent Bar */}
                <div className={`h-1.5 w-full ${srv.topBar}`} />

                <div className="p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${srv.badgeClass}`}
                    >
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.9}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d={srv.iconPath}
                        />
                      </svg>
                    </span>

                    <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-600 ring-1 ring-zinc-200/80">
                      {srv.code} &bull; {srv.tag}
                    </span>
                  </div>

                  <h2 className="mt-4 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase leading-snug text-[#2C1A12]">
                    {srv.title}
                  </h2>

                  <p className="mt-2 text-xs leading-relaxed text-zinc-600 sm:text-sm">
                    {srv.desc}
                  </p>
                </div>
              </div>

              <div className="border-t border-zinc-200/60 bg-white/60 px-6 py-3">
                <Link
                  href={srv.ctaHref}
                  className={`inline-flex items-center gap-1 text-xs font-bold transition ${srv.linkClass}`}
                >
                  <span>{srv.ctaLabel}</span>
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                    &rarr;
                  </span>
                </Link>
              </div>
            </article>
          </ScrollReveal>
        ))}
      </div>

      {/* CTA Banner */}
      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-[#2C1A12] via-[#3A2218] to-[#2C1A12] p-6 text-white shadow-sm sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
            Membership Portal
          </span>
          <h2 className="mt-0.5 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-white sm:text-3xl">
            Ready to Join or Renew Your Membership?
          </h2>
          <p className="mt-1 text-xs text-amber-100/80 sm:text-sm">
            Submit your application online or review our fee tiers and Terms of Reference.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/membership/apply"
            className="rounded-lg bg-[#B45309] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#D97706] sm:text-sm"
          >
            Apply / Renew Online &rarr;
          </Link>
          <Link
            href="/membership/guide"
            className="rounded-lg border border-amber-300/30 bg-white/10 px-5 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-white/15 sm:text-sm"
          >
            View Fee Schedule
          </Link>
        </div>
      </div>
    </div>
  );
}
