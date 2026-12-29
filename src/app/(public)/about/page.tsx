import type { Metadata } from 'next';
import Link from 'next/link';
import { createServerSupabase } from '@/lib/supabase/server';
import { ScrollReveal } from '@/components/public/ScrollReveal';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'About the Film Association of Bhutan (FAB) — History, Vision & Mandate',
  description:
    'Founded on September 9, 1999 (originally MPAB), the Film Association of Bhutan (འབྲུག་གློག་བརྙན་ཚོགས་པ།) is the apex CSO representing Bhutanese filmmakers, artists, and crew.',
  keywords: [
    'Film Association of Bhutan',
    'Motion Picture Association of Bhutan',
    'MPAB',
    'Bhutan Film Association',
    'BFA',
    'National Film Policy of Bhutan',
    'Strategic Plan 2027-2029',
    'National Order of Merit Gold',
  ],
};

const WHAT_WE_DO = [
  {
    title: 'Advocacy & Policy',
    desc: 'Partner with the Royal Government and regulatory bodies like the Bhutan InfoComm and Media Authority (BICMA) to strengthen the film ecosystem and protect member welfare.',
  },
  {
    title: 'Skill Development',
    desc: 'Drive industry professionalization through training and mentorship in screenwriting, cinematography, acting, sound, and emerging technologies.',
  },
  {
    title: 'Recognition & Standards',
    desc: 'Celebrate excellence through national awards, screenings, and festivals while upholding ethical standards, intellectual property rights, anti-piracy protections, and fair working conditions.',
  },
];

const CORE_VALUES = [
  {
    title: 'Cultural Authenticity & Stewardship',
    desc: 'Upholding Bhutanese traditions, languages, and Gross National Happiness (GNH) values as the creative foundation of our cinema.',
  },
  {
    title: 'Integrity & Accountability',
    desc: 'Practicing transparent, ethical, and CSOA-compliant governance in service of our members and partners.',
  },
  {
    title: 'Inclusivity & Solidarity',
    desc: 'Representing all crafts, guilds, regions, and emerging youth voices equally across the film ecosystem.',
  },
  {
    title: 'Creative & Technical Excellence',
    desc: 'Committing to continuous learning, innovation, and world-class production standards.',
  },
  {
    title: 'Collaboration & Partnership',
    desc: 'Fostering unity among filmmakers and building mutually beneficial alliances across public, private, and international sectors.',
  },
];

const HISTORY_MILESTONES = [
  {
    year: '1999',
    title: 'Founding as MPAB',
    desc: 'A pioneering group of senior Bhutanese filmmakers—including early industry figures like Pelden Dorji—formed the Motion Picture Association of Bhutan (MPAB). This coincided with the introduction of television and the internet in Bhutan, which rapidly accelerated local film production. Its core mandate was to bring professionalism to the emerging industry while preserving and promoting Bhutan’s unique culture, traditions, and languages through film and music.',
  },
  {
    year: '2010',
    title: 'Royal Audience & Vision',
    desc: 'A landmark 2010 audience granted by His Majesty The King to the film fraternity reshaped the association’s trajectory. His Majesty emphasized developing the film sector in a structured, sustainable way aligned with Gross National Happiness—positioning cinema as a tool to safeguard cultural heritage, spark social dialogue, and create creative livelihoods.',
  },
  {
    year: '2014',
    title: 'Rebranding to BFA',
    desc: 'To better reflect its expanding role in the national creative sector, MPAB was officially renamed the Bhutan Film Association (BFA). During this period, the association also worked to formalize rural distribution networks and screening kits across the country.',
  },
  {
    year: '2017',
    title: 'Merger & Formation of FAB',
    desc: 'In 2017, the Bhutan Film Association merged with another industry group, Cine Bhutan, adopting its current name, the Film Association of Bhutan (FAB).',
  },
  {
    year: '2020s – 2026',
    title: 'Recent Developments & Strategic Roadmap',
    desc: 'Today, FAB represents over 250 registered practitioners across directing, producing, acting, music, and technical crews. It works alongside regulatory bodies like the Bhutan InfoComm and Media Authority (BICMA) to organize national film awards, capacity-building workshops, and anti-piracy advocacy, while advancing institutional governance and its Strategic Plan 2027–2029 to address financing gaps, exhibition shortages, and digital streaming competition.',
  },
];

export default async function AboutAssociationPage() {
  const supabase = await createServerSupabase();

  const [membersCountRes, filmsCountRes] = await Promise.all([
    supabase.from('members').select('id', { count: 'exact', head: true }),
    supabase.from('films').select('id', { count: 'exact', head: true }),
  ]);

  const totalMembers = membersCountRes.count || 250;
  const totalFilms = filmsCountRes.count || 100;

  const aboutJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    mainEntity: {
      '@type': 'Organization',
      name: 'Film Association of Bhutan',
      alternateName: [
        'FAB',
        'Motion Picture Association of Bhutan',
        'MPAB',
        'Bhutan Film Association',
        'BFA',
        'འབྲུག་གློག་བརྙན་ཚོགས་པ།',
      ],
      foundingDate: '1999-09-09',
      award: 'National Order of Merit (Gold)',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Thimphu',
        addressCountry: 'BT',
      },
    },
  };
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />

      {/* Page Header & Sub-Navigation */}
      <div className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          འབྲུག་གློག་བརྙན་ཚོགས་པ། • Founded September 9, 1999
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
          About the Film Association of Bhutan (FAB)
        </h1>
        <p className="mt-3 max-w-4xl text-sm leading-relaxed text-zinc-700 sm:text-base">
          Founded on September 9, 1999, by pioneering senior filmmakers, the Film Association of Bhutan (FAB) has led the nation’s cinematic journey for over 25 years. Registered as a Civil Society Organization (CSO) and governed by an elected Board, FAB represents more than {totalMembers} registered professionals—including directors, producers, actors, musicians, and technical crew—working to build a sustainable, world-class creative sector that supports Bhutan’s economy.
        </p>

        {/* Sub-menu Pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/about"
            className="rounded-lg bg-[#2C1A12] px-4 py-2 text-xs font-bold text-white sm:text-sm"
          >
            About the Association
          </Link>
          <Link
            href="/about/board"
            className="rounded-lg bg-[#F3F4F7] px-4 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12] sm:text-sm"
          >
            Board of Trustees
          </Link>
          <Link
            href="/about/management"
            className="rounded-lg bg-[#F3F4F7] px-4 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12] sm:text-sm"
          >
            Management &amp; Secretariat
          </Link>
        </div>

        {/* Fast In-Page Section Jump Links */}
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-4 text-xs font-bold text-zinc-500">
          <span className="uppercase tracking-wider text-zinc-400">Jump to:</span>
          <a href="#royal-vision" className="hover:text-[#B45309]">
            Our Story &amp; Royal Vision
          </a>
          <span>•</span>
          <a href="#what-we-do" className="hover:text-[#B45309]">
            What We Do
          </a>
          <span>•</span>
          <a href="#vision-mission" className="hover:text-[#B45309]">
            Vision, Mission &amp; Core Values
          </a>
          <span>•</span>
          <a href="#strategic-plan" className="hover:text-[#B45309]">
            Strategic Plan 2027–2029
          </a>
          <span>•</span>
          <a href="#history" className="hover:text-[#B45309]">
            History &amp; Milestones (1999–2026)
          </a>
        </div>
      </div>

      {/* At-a-Glance Institutional Highlights */}
      <ScrollReveal>
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 sm:gap-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
              Established
            </p>
            <p className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-[#2C1A12] sm:text-3xl">
              Sept 9, 1999
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Registered Civil Society Organization (CSO)
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
              Registered Fraternity
            </p>
            <p className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-[#2C1A12] sm:text-3xl">
              {totalMembers}+ Members
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Directors, actors, musicians &amp; technical crew
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
              BMDB Film Archive
            </p>
            <p className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-[#2C1A12] sm:text-3xl">
              {totalFilms}+ Films
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Documenting Bhutanese cinema since 1989
            </p>
          </div>

          <div className="rounded-2xl border border-amber-500/30 bg-[#2C1A12] p-5 text-white shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
              ★ Royal Conferment
            </p>
            <p className="mt-1 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-white sm:text-2xl">
              Order of Merit (Gold)
            </p>
            <p className="mt-1 text-xs text-amber-100/75">
              Conferred by His Majesty The King
            </p>
          </div>
        </div>
      </ScrollReveal>

      {/* Our Story & Royal Vision + National Order of Merit */}
      <ScrollReveal>
        <section
          id="royal-vision"
          aria-labelledby="royal-vision-heading"
          className="mt-12 grid gap-8 lg:grid-cols-12"
        >
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-10 lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
              Gross National Happiness &amp; Cinema
            </span>
            <h2
              id="royal-vision-heading"
              className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-[#2C1A12] sm:text-3xl"
            >
              Our Story &amp; Royal Vision
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-700 sm:text-base">
              Though young, Bhutanese cinema has grown from small, resource-strapped beginnings into an internationally acclaimed industry rooted in local languages, folklore, music, and lived realities.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-zinc-700 sm:text-base">
              This growth is deeply inspired by the enlightened leadership of{' '}
              <strong className="text-[#2C1A12]">His Majesty The King</strong>, whose landmark 2010 audience with the film fraternity championed cinema as a vital socio-cultural force under the principles of{' '}
              <strong className="text-[#2C1A12]">Gross National Happiness</strong>—preserving cultural heritage, sparking social dialogue, and creating sustainable livelihoods.
            </p>
          </div>

          <div
            id="merit-award"
            className="flex flex-col justify-between rounded-2xl border border-amber-500/30 bg-[#2C1A12] p-6 text-white shadow-sm sm:p-10 lg:col-span-5"
          >
            <div>
              <span className="inline-block rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
                ★ National Recognition
              </span>
              <h2 className="mt-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-white sm:text-3xl">
                National Order of Merit <span className="text-amber-400">(Gold)</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-amber-100/85">
                Conferred upon the Film Association of Bhutan by His Majesty The King in recognition of over 25 years of dedicated service in safeguarding Bhutanese culture, promoting Dzongkha and regional languages, and nurturing national storytelling.
              </p>
            </div>

            <div className="mt-6 border-t border-white/15 pt-4">
              <Link
                href="/awards"
                className="text-sm font-bold text-amber-400 hover:underline"
              >
                Explore National Film Awards →
              </Link>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* What We Do */}
      <ScrollReveal>
        <section id="what-we-do" aria-labelledby="what-we-do-heading" className="mt-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
            Institutional Mandate
          </span>
          <h2
            id="what-we-do-heading"
            className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-[#2C1A12] sm:text-3xl"
          >
            What We Do
          </h2>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {WHAT_WE_DO.map((item, idx) => (
              <div
                key={item.title}
                className="fab-card-hover rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF6FF] font-[family-name:var(--font-oswald)] text-sm font-bold text-[#B45309]">
                  0{idx + 1}
                </span>
                <h3 className="mt-4 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-[#2C1A12]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* Vision, Mission & 5 Core Values */}
      <ScrollReveal>
        <section id="vision-mission" aria-labelledby="vision-heading" className="mt-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
            Guiding Framework
          </span>
          <h2
            id="vision-heading"
            className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-[#2C1A12] sm:text-3xl"
          >
            Vision, Mission &amp; Core Values
          </h2>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {/* Vision Card */}
            <div className="rounded-2xl border border-blue-200/70 bg-[#EEF6FF]/80 p-6 sm:p-8">
              <span className="inline-block rounded-md bg-[#2C1A12] px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
                Our Vision
              </span>
              <p className="mt-4 font-[family-name:var(--font-oswald)] text-xl font-bold leading-snug text-[#2C1A12] sm:text-2xl">
                “A vibrant, self-sustaining, and globally recognized Bhutanese film industry that safeguards cultural heritage, empowers creative professionals, and enriches society through authentic storytelling.”
              </p>
            </div>

            {/* Mission Card */}
            <div className="rounded-2xl border-l-4 border-[#B45309] border-y border-r border-zinc-200 bg-white p-6 shadow-xs sm:p-8">
              <span className="inline-block rounded-md bg-[#F3F4F7] px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-[#B45309]">
                Our Mission
              </span>
              <p className="mt-4 text-sm leading-relaxed text-zinc-700 sm:text-base">
                To unite, represent, and professionalize Bhutan’s film fraternity by strengthening institutional governance, championing progressive policies and intellectual property protection, building technical and entrepreneurial capacity, and expanding domestic and international market access.
              </p>
            </div>
          </div>

          {/* 5 Core Values */}
          <div className="mt-8">
            <h3 className="font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-[#2C1A12]">
              Five Foundational Core Values
            </h3>
            <p className="mt-1 text-sm text-zinc-600">
              FAB’s governance, partnerships, and daily operations are anchored in five foundational principles:
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {CORE_VALUES.map((val, idx) => (
                <div
                  key={val.title}
                  className="fab-card-hover rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs"
                >
                  <span className="font-[family-name:var(--font-oswald)] text-lg font-bold text-[#B45309]">
                    0{idx + 1}
                  </span>
                  <h4 className="mt-2 font-[family-name:var(--font-oswald)] text-base font-bold uppercase leading-snug text-[#2C1A12]">
                    {val.title}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                    {val.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>
      {/* Looking Ahead: Strategic Plan 2027–2029 */}
      <ScrollReveal>
        <section
          id="strategic-plan"
          aria-labelledby="strategic-heading"
          className="mt-12 rounded-2xl border border-amber-500/30 bg-[#2C1A12] p-6 text-white shadow-md sm:p-10"
        >
          <div className="max-w-4xl space-y-3">
            <span className="inline-block rounded-full border border-amber-400/40 bg-amber-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
              Three-Year Roadmap • National Film Policy of Bhutan
            </span>
            <h2
              id="strategic-heading"
              className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-white sm:text-4xl"
            >
              Looking Ahead: Strategic Plan 2027–2029
            </h2>
            <p className="text-sm leading-relaxed text-amber-100/90 sm:text-base">
              To overcome industry challenges such as limited financing, infrastructure gaps, piracy, and shifting streaming habits, FAB has launched its{' '}
              <strong className="text-white">Strategic Plan 2027–2029</strong>. Grounded in the{' '}
              <strong className="text-amber-300">National Film Policy of Bhutan</strong>, this three-year roadmap focuses on strengthening institutional capacity, expanding member services, attracting investment, and unlocking domestic and global markets so Bhutanese creativity and commercial sustainability thrive together.
            </p>
          </div>
        </section>
      </ScrollReveal>

      {/* History: Key Milestones & Evolution (1999–2026) */}
      <ScrollReveal>
        <section id="history" aria-labelledby="history-heading" className="mt-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
            Institutional Journey
          </span>
          <h2
            id="history-heading"
            className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-[#2C1A12] sm:text-3xl"
          >
            History: Key Milestones &amp; Evolution
          </h2>

          <div className="relative mt-8 space-y-6 border-l-2 border-[#B45309]/40 pl-6 sm:pl-8">
            {HISTORY_MILESTONES.map((item) => (
              <div
                key={item.year}
                className="fab-card-hover relative rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs"
              >
                {/* Timeline Dot */}
                <span className="absolute -left-[33px] top-7 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#B45309] ring-2 ring-[#2C1A12]/20 sm:-left-[41px]" />

                <span className="inline-block rounded-md bg-[#2C1A12] px-3 py-1 font-[family-name:var(--font-oswald)] text-xs font-bold uppercase tracking-wider text-amber-300">
                  {item.year}
                </span>
                <h3 className="mt-2.5 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-[#2C1A12]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
