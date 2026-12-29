import Link from 'next/link';
import { RoyalPortrait } from '@/components/public/RoyalPortrait';
import { ScrollReveal } from '@/components/public/ScrollReveal';

const RECOGNITION_PILLARS = [
  {
    title: 'Cultural Preservation',
    description:
      'Safeguarding Dzongkha and regional languages, traditional values, and Bhutanese oral storytelling through motion pictures.',
  },
  {
    title: 'Creative Youth Empowerment',
    description:
      'Creating sustainable livelihoods and technical career pathways for Bhutanese actors, directors, writers, and film crews.',
  },
  {
    title: 'National Identity & Global Reach',
    description:
      'Representing Gross National Happiness (GNH) and authentic Bhutanese narratives on regional and international cinema stages.',
  },
];

export default function OrderOfMeritPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      {/* Page Header & Sub-Navigation */}
      <header className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Royal Recognition • Highest Institutional Honour
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
          National Order of Merit (Gold)
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-zinc-600 sm:text-base">
          Conferred upon the Film Association of Bhutan (FAB) by His Majesty The King in recognition of distinguished service to the Tsa-Wa-Sum through cinema and cultural preservation.
        </p>

        {/* Submenu Tabs */}
        <nav
          aria-label="About section navigation"
          className="mt-6 flex flex-wrap gap-2"
        >
          <Link
            href="/about"
            className="rounded-lg bg-[#F3F4F7] px-4 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12] sm:text-sm"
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
          <Link
            href="/about/order-of-merit"
            aria-current="page"
            className="rounded-lg bg-[#2C1A12] px-4 py-2 text-xs font-bold text-white sm:text-sm"
          >
            Order of Merit (Gold)
          </Link>
        </nav>
      </header>
      {/* Main Feature Section: Portrait of His Majesty + Write-Up */}
      <ScrollReveal>
        <article className="mt-8 overflow-hidden rounded-2xl border border-amber-500/40 bg-[#2C1A12] text-white shadow-md">
          <div className="grid items-start gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:gap-10">
            {/* Portrait Column */}
            <figure className="flex flex-col items-center lg:col-span-4">
              <RoyalPortrait
                src="/hero-1.jpg"
                alt="His Majesty The King conferring the National Order of Merit (Gold) upon the Film Association of Bhutan"
              />
              <figcaption className="mt-3 max-w-[340px] text-center text-xs leading-relaxed text-amber-200/85">
                His Majesty Druk Gyalpo Jigme Khesar Namgyel Wangchuck — Royal Patronage &amp; National Order of Merit (Gold) Conferral.
              </figcaption>
            </figure>

            {/* Dummy Write-Up Column */}
            <div className="space-y-5 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-[#B45309] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
                  ★ National Order of Merit (Gold)
                </span>
                <span className="rounded-full border border-amber-300/30 bg-white/5 px-3 py-1 text-xs font-semibold text-amber-200">
                  National Day Royal Honour
                </span>
              </div>

              <h2 className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-white sm:text-4xl">
                A Historic Milestone for Bhutanese Cinema
              </h2>

              <div className="space-y-4 text-sm leading-relaxed text-amber-50/90 sm:text-base">
                <p>
                  <strong>[Dummy Write-Up — Replace with Official Citation]</strong>{' '}
                  During the National Day celebrations, His Majesty The King graciously conferred the prestigious{' '}
                  <strong className="text-amber-300">
                    National Order of Merit (Gold)
                  </strong>{' '}
                  upon the Film Association of Bhutan (FAB) in recognition of the film fraternity’s dedicated contributions to preserving Bhutan’s unique cultural heritage, promoting national language, and nurturing contemporary Bhutanese storytelling.
                </p>

                <p>
                  Instituted by His Majesty Druk Gyalpo Jigme Khesar Namgyel Wangchuck to honour distinguished and meritorious service to the nation, the National Order of Merit (Gold) stands as the defining institutional milestone in the history of Bhutanese motion pictures. It acknowledges the collective perseverance of pioneering filmmakers, actors, technicians, producers, and storytellers who built a homegrown cinema industry from the ground up.
                </p>

                <p>
                  Guided by His Majesty’s visionary wisdom and unwavering encouragement for the creative arts, the Film Association of Bhutan remains deeply committed to elevating professional standards, safeguarding intellectual property, empowering emerging youth talent, and carrying the spirit of Bhutanese cinema to audiences across the Kingdom and around the world.
                </p>
              </div>

              <blockquote className="rounded-xl border-l-4 border-amber-400 bg-white/5 p-4 text-xs italic leading-relaxed text-amber-100 sm:text-sm">
                “Blessed by the Golden Throne, the Film Association of Bhutan rededicates itself to serving the Tsa-Wa-Sum with integrity, creativity, and excellence in every frame.”
              </blockquote>
            </div>
          </div>
        </article>
      </ScrollReveal>

      {/* Three Pillars Section */}
      <section aria-labelledby="merit-pillars-heading" className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="merit-pillars-heading"
            className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12]"
          >
            Enduring Commitment Under Royal Recognition
          </h2>
          <span className="text-xs font-semibold text-zinc-500">
            Heritage • Talent • Storytelling
          </span>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {RECOGNITION_PILLARS.map((pillar, idx) => (
            <ScrollReveal key={pillar.title} delayMs={idx * 60}>
              <div className="fab-card-hover flex h-full flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
                <div>
                  <span className="inline-block rounded-md bg-[#EEF6FF] px-2.5 py-0.5 text-[11px] font-bold text-[#2C1A12]">
                    0{idx + 1} • Core Mandate
                  </span>
                  <h3 className="mt-2 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-[#2C1A12]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                    {pillar.description}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </div>
  );
}
