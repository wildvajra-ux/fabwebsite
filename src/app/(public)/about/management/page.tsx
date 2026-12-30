import type { Metadata } from 'next';
import Link from 'next/link';
import {
  BoardTrusteeCard,
  type BoardMember,
} from '@/components/public/BoardTrusteeCard';
import { ScrollReveal } from '@/components/public/ScrollReveal';

export const metadata: Metadata = {
  title: 'Management & Secretariat — Film Association of Bhutan (FAB)',
  description:
    'Meet the Executive Secretariat of the Film Association of Bhutan (FAB), led by Executive Director Kezang Thinley alongside Program, Finance, Legal, and Media officers in Thimphu.',
};

const EXECUTIVE_DIRECTOR: BoardMember = {
  id: 'ed-kezang-thinley',
  name: 'Kezang Thinley',
  role: 'Executive Director',
  photoUrl: '/staff-kezang-thinley.jpg',
  isFeatured: true,
  facebookUrl: 'https://facebook.com',
  tiktokUrl: 'https://tiktok.com',
  email: 'ed.fab@gmail.com',
  bio: 'Kezang Thinley serves as the Executive Director of the Film Association of Bhutan (FAB), leading the Secretariat’s strategic operations, institutional partnerships, and implementation of the Strategic Plan 2027–2029. He oversees national film policy coordination with government agencies and regulatory bodies, international festival collaborations, and digital modernization initiatives across the Bhutanese film sector.',
};

const SECRETARIAT_TEAM: BoardMember[] = [
  {
    id: 'jigme-zangmo',
    name: 'Jigme Zangmo',
    role: 'Program Officer',
    categoryBadge: 'Programs & Festivals',
    photoUrl: '/staff-jigme-zangmo.jpg',
    facebookUrl: 'https://facebook.com',
    tiktokUrl: 'https://tiktok.com',
    email: 'programs.fab@gmail.com',
    bio: 'Jigme Zangmo coordinates capacity-building workshops, technical masterclasses, National Film Awards logistics, and domestic and international screening programs for registered members of the Film Association of Bhutan.',
  },
  {
    id: 'jigme-lhendup',
    name: 'Jigme Lhendup',
    role: 'Finance Officer',
    categoryBadge: 'Finance & Accounts',
    photoUrl: '/staff-jigme-lhendup.jpg',
    facebookUrl: 'https://facebook.com',
    tiktokUrl: 'https://tiktok.com',
    email: 'finance.fab@gmail.com',
    bio: 'Jigme Lhendup manages financial administration, budgeting, grant accounting, membership fee records, and Civil Society Organization Authority (CSOA) financial compliance for the Secretariat.',
  },
  {
    id: 'sonam-choden',
    name: 'Sonam Choden',
    role: 'Legal Officer',
    categoryBadge: 'Legal & Governance',
    photoUrl: '/staff-sonam-choden.jpg',
    facebookUrl: 'https://facebook.com',
    tiktokUrl: 'https://tiktok.com',
    email: 'legal.fab@gmail.com',
    bio: 'Sonam Choden advises on intellectual property protection, anti-piracy enforcement, production contract standards, CSOA regulatory compliance, and confidential grievance redressal mediation for FAB members.',
  },
  {
    id: 'karma-sonam',
    name: 'Karma Sonam',
    role: 'Media and Communications',
    categoryBadge: 'Media & Public Relations',
    photoUrl: '/staff-karma-sonam.jpg',
    facebookUrl: 'https://facebook.com',
    tiktokUrl: 'https://tiktok.com',
    email: 'media.fab@gmail.com',
    bio: 'Karma Sonam leads public communications, official circulars, digital media outreach, press releases, and content curation for the Bhutan Movie Database (BMDB) and FAB’s public platforms.',
  },
];

export default function ManagementSecretariatPage() {
  const secretariatJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Film Association of Bhutan — Executive Secretariat',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Thimphu',
      addressCountry: 'BT',
    },
    employee: [EXECUTIVE_DIRECTOR, ...SECRETARIAT_TEAM].map((staff) => ({
      '@type': 'Person',
      name: staff.name,
      jobTitle: staff.role,
      description: staff.bio,
      ...(staff.email ? { email: staff.email } : {}),
    })),
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(secretariatJsonLd) }}
      />

      {/* Clean Pill-Free Header */}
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
            <Link href="/about" className="hover:text-[#2C1A12]">
              About
            </Link>
            <span>/</span>
            <span className="font-bold uppercase tracking-wider text-[#B45309]">
              Management &amp; Secretariat
            </span>
          </nav>

          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link
              href="/about"
              className="text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-[#B45309]"
            >
              About the Association
            </Link>
            <span className="text-zinc-300">|</span>
            <Link
              href="/about/board"
              className="text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-[#B45309]"
            >
              Board of Trustees
            </Link>
          </div>
        </div>

        <span className="mt-3 inline-block text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Executive Secretariat &bull; Thimphu
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
          Management &amp; Secretariat
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-zinc-600 sm:text-base">
          The Secretariat executes Board directives, delivers member services, manages legal and financial compliance, and drives national cinema programs.
        </p>
      </div>

      {/* Executive Director Spotlight */}
      <ScrollReveal>
        <section aria-label="Executive Director" className="mt-8">
          <BoardTrusteeCard member={EXECUTIVE_DIRECTOR} />
        </section>
      </ScrollReveal>

      {/* Secretariat Officers (Balanced 2-Column Grid) */}
      <section aria-labelledby="secretariat-grid-heading" className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-2.5">
          <h2
            id="secretariat-grid-heading"
            className="font-[family-name:var(--font-oswald)] text-xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-2xl"
          >
            Secretariat Officers
          </h2>
          <span className="text-xs font-semibold text-zinc-500">
            Programs &bull; Finance &bull; Legal &bull; Media &amp; Communications
          </span>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {SECRETARIAT_TEAM.map((officer, idx) => (
            <ScrollReveal key={officer.id} delayMs={(idx % 2) * 60}>
              <BoardTrusteeCard member={officer} />
            </ScrollReveal>
          ))}
        </div>
      </section>
    </div>
  );
}
