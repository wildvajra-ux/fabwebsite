import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { createServerSupabase } from '@/lib/supabase/server';
import { ScrollReveal } from '@/components/public/ScrollReveal';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Festival & National Film Awards — Film Association of Bhutan',
  description:
    'Honoring excellence in Bhutanese cinema: explore National Film Awards editions, all 21 official award categories, winning films, and recipients.',
};

interface AwardRow {
  id: string;
  year: number;
  event_name: string | null;
  awarding_agency: string | null;
  award_category: string | null;
  award_rank: number | null;
  winner_name: string | null;
  award_image_url: string | null;
  films?: {
    id: string;
    slug: string | null;
    title: string;
    release_year: number | null;
    poster_url: string | null;
  } | null;
  film_professionals?: {
    id: string;
    slug: string | null;
    display_name: string;
  } | null;
}

export default async function FestivalAndAwardsPage() {
  const supabase = await createServerSupabase();

  const { data: awardsData } = await supabase
    .from('awards_festivals')
    .select(
      `
      id,
      year,
      event_name,
      awarding_agency,
      award_category,
      award_rank,
      winner_name,
      award_image_url,
      films ( id, slug, title, release_year, poster_url ),
      film_professionals ( id, slug, display_name )
    `
    )
    .order('year', { ascending: false })
    .order('award_rank', { ascending: true });

  const awards = (awardsData as unknown as AwardRow[]) || [];

  // Group awards by Year (newest edition first)
  const groupedByYear = awards.reduce<Record<number, AwardRow[]>>((acc, item) => {
    const yr = item.year || 0;
    if (!acc[yr]) acc[yr] = [];
    acc[yr].push(item);
    return acc;
  }, {});

  const sortedYears = Object.keys(groupedByYear)
    .map(Number)
    .sort((a, b) => b - a);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      {/* Page Header */}
      <div className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Celebrating Cinematic Excellence • 21 Official Categories
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
          Festival &amp; National Film Awards
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
          Recognizing outstanding achievements in Bhutanese filmmaking, acting, directing, screenwriting, and technical craftsmanship.
        </p>
      </div>

      {/* Royal Honor Highlight */}
      <ScrollReveal>
        <div className="mt-8 rounded-2xl border border-amber-500/30 bg-[#2C1A12] p-6 text-white shadow-sm sm:p-8">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
            ★ Institutional Milestone
          </span>
          <h2 className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-white sm:text-3xl">
            National Order of Merit (Gold)
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-amber-100/85">
            Conferred upon the Film Association of Bhutan by His Majesty The King in recognition of FAB’s service to Bhutanese arts, culture, and national cinema.
          </p>
        </div>
      </ScrollReveal>

      {/* Awards Archive Grouped by Year */}
      <section aria-labelledby="awards-archive-heading" className="mt-10 space-y-12">
        <h2 id="awards-archive-heading" className="sr-only">
          National Film Awards Honors by Year
        </h2>

        {sortedYears.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center">
            <p className="text-sm text-zinc-600">
              National Film Awards editions and winners published in{' '}
              <strong className="text-zinc-800">National Film Awards</strong> inside the Admin Portal will display here automatically.
            </p>
            <Link
              href="/films"
              className="mt-4 inline-block text-sm font-bold text-[#B45309] hover:underline"
            >
              Browse Bhutan Films Catalog (BMDB) →
            </Link>
          </div>
        ) : (
          sortedYears.map((year) => {
            const yearItems = groupedByYear[year];
            const editionTitle =
              yearItems.find((i) => i.event_name)?.event_name ||
              `National Film Awards ${year}`;
            const agency = yearItems.find((i) => i.awarding_agency)?.awarding_agency;

            return (
              <div key={year} className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-2 border-b border-zinc-200 pb-3">
                  <div>
                    <span className="rounded-md bg-[#2C1A12] px-2.5 py-0.5 font-mono text-xs font-bold text-amber-300">
                      {year}
                    </span>
                    <h3 className="mt-1.5 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-3xl">
                      {editionTitle}
                    </h3>
                  </div>
                  {agency && (
                    <span className="text-xs font-semibold text-zinc-500">
                      Presented by {agency}
                    </span>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {yearItems.map((item, idx) => {
                    const thumbUrl =
                      item.award_image_url || item.films?.poster_url || null;
                    const displayWinner =
                      item.winner_name ||
                      item.film_professionals?.display_name ||
                      item.films?.title ||
                      'Recipient';

                    return (
                      <ScrollReveal key={item.id} delayMs={(idx % 3) * 40}>
                        <div className="fab-card-hover flex h-full items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs hover:border-[#B45309]/50">
                          {thumbUrl && (
                            <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-[#2C1A12]">
                              <Image
                                src={thumbUrl}
                                alt={displayWinner}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <span className="inline-block rounded bg-amber-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#B45309] ring-1 ring-amber-200/80">
                              {item.award_category || 'Special Recognition'}
                            </span>

                            <h4 className="mt-2 font-[family-name:var(--font-oswald)] text-lg font-bold uppercase leading-snug text-zinc-900">
                              {item.film_professionals ? (
                                <Link
                                  href={`/professionals/${
                                    item.film_professionals.slug ||
                                    item.film_professionals.id
                                  }`}
                                  className="hover:text-[#B45309]"
                                >
                                  {displayWinner}
                                </Link>
                              ) : (
                                displayWinner
                              )}
                            </h4>

                            {item.films && (
                              <p className="mt-1 text-xs font-semibold text-zinc-600">
                                Film:{' '}
                                <Link
                                  href={`/films/${item.films.slug || item.films.id}`}
                                  className="text-zinc-800 hover:text-[#B45309] hover:underline"
                                >
                                  {item.films.title}
                                  {item.films.release_year
                                    ? ` (${item.films.release_year})`
                                    : ''}
                                </Link>
                              </p>
                            )}
                          </div>
                        </div>
                      </ScrollReveal>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
