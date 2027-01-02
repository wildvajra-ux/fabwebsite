import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { createServerSupabase } from '@/lib/supabase/server';
import { ScrollReveal } from '@/components/public/ScrollReveal';
import { PaginationBar } from '@/components/public/PaginationBar';
import { TrailerModalButton } from '@/components/public/TrailerModalButton';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Bhutan Films Catalog (BMDB 1989 – Present)',
  description:
    'Explore the complete Bhutan Movie Database (BMDB) archive of Bhutanese feature films, documentaries, and award winners from 1989 to the present.',
};

const ERAS = [
  { label: 'All Eras', value: '' },
  { label: '2025 – 2026', value: '2025-2026' },
  { label: '2020 – 2024', value: '2020-2024' },
  { label: '2010 – 2019', value: '2010-2019' },
  { label: '2000 – 2009', value: '2000-2009' },
  { label: '1989 – 1999', value: '1989-1999' },
];

const GENRES = [
  'All',
  'Drama',
  'Historical',
  'Documentary',
  'Comedy',
  'Thriller',
  'Spiritual',
];

const SORT_OPTIONS = [
  { label: 'Newest First', value: 'newest' },
  { label: 'Oldest First', value: 'oldest' },
  { label: 'Title (A – Z)', value: 'az' },
];

const FILMS_PAGE_SIZE = 20;

export default async function BhutanFilmsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    era?: string;
    genre?: string;
    sort?: string;
    view?: string;
    featured?: string;
    page?: string;
  }>;
}) {
  const { q, era, genre, sort, view, featured, page } = await searchParams;
  const searchQuery = q?.trim() || '';
  const activeEra = era || '';
  const activeGenre = genre && genre !== 'All' ? genre : '';
  const activeSort = sort || 'newest';
  const activeView = view === 'list' ? 'list' : 'grid';
  const onlyFeatured = featured === '1';
  const currentPage = Math.max(1, Number(page) || 1);
  const from = (currentPage - 1) * FILMS_PAGE_SIZE;
  const to = from + FILMS_PAGE_SIZE - 1;

  const supabase = await createServerSupabase();

  // Fetch 1 Featured Spotlight film for default Page 1 view
  const isDefaultLanding =
    !searchQuery &&
    !activeEra &&
    !activeGenre &&
    !onlyFeatured &&
    currentPage === 1;

  const { data: spotlightData } = isDefaultLanding
    ? await supabase
        .from('films')
        .select(
          'id, slug, title, release_year, genres, language, synopsis, poster_url, youtube_trailer_url'
        )
        .eq('is_featured', true)
        .order('release_year', { ascending: false })
        .limit(1)
    : { data: null };

  const spotlightFilm = spotlightData?.[0] || null;

  let query = supabase
    .from('films')
    .select(
      'id, slug, title, release_year, genres, language, release_status, is_featured, synopsis, poster_url, youtube_trailer_url',
      { count: 'exact' }
    );

  if (searchQuery) {
    query = query.ilike('title', '%' + searchQuery + '%');
  }

  if (onlyFeatured) {
    query = query.eq('is_featured', true);
  }

  if (activeEra && activeEra.includes('-')) {
    const [startYear, endYear] = activeEra.split('-').map(Number);
    if (!Number.isNaN(startYear) && !Number.isNaN(endYear)) {
      query = query.gte('release_year', startYear).lte('release_year', endYear);
    }
  }

  if (activeGenre) {
    query = query.contains('genres', [activeGenre]);
  }

  if (activeSort === 'oldest') {
    query = query
      .order('release_year', { ascending: true })
      .order('title', { ascending: true });
  } else if (activeSort === 'az') {
    query = query.order('title', { ascending: true });
  } else {
    query = query
      .order('release_year', { ascending: false })
      .order('title', { ascending: true });
  }

  const { data: filmsData, count } = await query.range(from, to);
  const films = filmsData || [];
  const totalCount = count || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / FILMS_PAGE_SIZE));

  function buildUrl(overrides: Record<string, string>) {
    const params = new URLSearchParams();
    const merged: Record<string, string> = {
      q: searchQuery,
      era: activeEra,
      genre: activeGenre,
      sort: activeSort !== 'newest' ? activeSort : '',
      view: activeView !== 'grid' ? activeView : '',
      featured: onlyFeatured ? '1' : '',
      ...overrides,
    };
    Object.entries(merged).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    const qs = params.toString();
    return qs ? '/films?' + qs : '/films';
  }
  return (
    <div className="bg-[#F9FBFC] pb-16">
      {/* 1. DARK ESPRESSO CINEMATIC ARCHIVE HEADER */}
      <section className="bg-[#2C1A12] pb-10 pt-8 text-white sm:pb-12 sm:pt-10">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Bhutan Movie Database (BMDB) • 1989 – Present
              </span>
              <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-white sm:text-5xl">
                Bhutan Films Archive
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-amber-100/80 sm:text-base">
                Explore certified Bhutanese feature films, documentaries, and
                cinematic milestones across decades.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-right">
                <p className="font-[family-name:var(--font-oswald)] text-2xl font-bold text-amber-300">
                  {totalCount}
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-100/70">
                  {totalCount === 1 ? 'Certified Film' : 'Certified Films'}
                </p>
              </div>
            </div>
          </div>

          <form
            method="GET"
            action="/films"
            className="mt-6 grid gap-3 rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-xs sm:grid-cols-12"
          >
            {activeView === 'list' && (
              <input type="hidden" name="view" value="list" />
            )}
            {onlyFeatured && <input type="hidden" name="featured" value="1" />}

            <div className="sm:col-span-4">
              <input
                type="text"
                name="q"
                defaultValue={searchQuery}
                placeholder="Search Bhutanese film title..."
                className="w-full rounded-lg border border-white/20 bg-[#1F120C] px-3.5 py-2.5 text-sm text-white placeholder:text-amber-100/45 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <select
                name="era"
                defaultValue={activeEra}
                className="w-full rounded-lg border border-white/20 bg-[#1F120C] px-3 py-2.5 text-sm font-medium text-white focus:border-amber-400 focus:outline-none"
              >
                {ERAS.map((item) => (
                  <option key={item.label} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <select
                name="genre"
                defaultValue={activeGenre || 'All'}
                className="w-full rounded-lg border border-white/20 bg-[#1F120C] px-3 py-2.5 text-sm font-medium text-white focus:border-amber-400 focus:outline-none"
              >
                {GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g === 'All' ? 'All Genres' : g}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <select
                name="sort"
                defaultValue={activeSort}
                className="w-full rounded-lg border border-white/20 bg-[#1F120C] px-3 py-2.5 text-sm font-medium text-white focus:border-amber-400 focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2 sm:col-span-2">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-[#D97706] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#B45309]"
              >
                Search
              </button>
              {(searchQuery || activeEra || activeGenre || onlyFeatured) && (
                <Link
                  href="/films"
                  className="flex items-center justify-center rounded-lg border border-white/25 bg-white/10 px-3 py-2.5 text-xs font-bold text-white hover:bg-white/20"
                >
                  Reset
                </Link>
              )}
            </div>
          </form>
          {/* One-Click Quick Category Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Link
              href="/films"
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                !activeEra && !activeGenre && !onlyFeatured && !searchQuery
                  ? 'bg-[#D97706] text-white'
                  : 'border border-white/20 bg-white/5 text-amber-100 hover:bg-white/15'
              }`}
            >
              All Films
            </Link>
            <Link
              href={buildUrl({
                era: '2025-2026',
                genre: '',
                featured: '',
                page: '1',
              })}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                activeEra === '2025-2026'
                  ? 'bg-[#D97706] text-white'
                  : 'border border-white/20 bg-white/5 text-amber-100 hover:bg-white/15'
              }`}
            >
              2025 – 2026 Releases
            </Link>
            <Link
              href={buildUrl({
                featured: onlyFeatured ? '' : '1',
                era: '',
                genre: '',
                page: '1',
              })}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                onlyFeatured
                  ? 'bg-[#D97706] text-white'
                  : 'border border-white/20 bg-white/5 text-amber-100 hover:bg-white/15'
              }`}
            >
              Featured Spotlight
            </Link>
            {['Drama', 'Thriller', 'Documentary', 'Historical'].map((g) => (
              <Link
                key={g}
                href={buildUrl({
                  genre: activeGenre === g ? '' : g,
                  featured: '',
                  page: '1',
                })}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  activeGenre === g
                    ? 'bg-[#D97706] text-white'
                    : 'border border-white/20 bg-white/5 text-amber-100 hover:bg-white/15'
                }`}
              >
                {g}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2. MAIN BODY CONTAINER */}
      <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-8 lg:px-12">
        {/* FEATURED SPOTLIGHT BANNER */}
        {spotlightFilm && (
          <div className="mb-10 overflow-hidden rounded-2xl border border-amber-700/25 bg-white shadow-xs">
            <div className="flex flex-col gap-6 p-5 sm:flex-row sm:items-center sm:p-6">
              <Link
                href={'/films/' + (spotlightFilm.slug || spotlightFilm.id)}
                className="relative mx-auto aspect-[2/3] w-36 shrink-0 overflow-hidden rounded-xl bg-[#2C1A12] shadow-md sm:mx-0 sm:w-40"
              >
                {spotlightFilm.poster_url ? (
                  <Image
                    src={spotlightFilm.poster_url}
                    alt={spotlightFilm.title}
                    fill
                    sizes="160px"
                    className="object-cover transition duration-300 hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-3 text-center font-[family-name:var(--font-oswald)] text-sm font-bold uppercase text-amber-200">
                    {spotlightFilm.title}
                  </div>
                )}
              </Link>

              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#2C1A12] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    BMDB Featured Spotlight
                  </span>
                  <span className="text-xs font-bold text-[#B45309]">
                    {spotlightFilm.release_year} •{' '}
                    {spotlightFilm.language || 'Dzongkha'}
                  </span>
                </div>

                <h2 className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-3xl">
                  <Link
                    href={'/films/' + (spotlightFilm.slug || spotlightFilm.id)}
                    className="hover:text-[#B45309]"
                  >
                    {spotlightFilm.title}
                  </Link>
                </h2>

                {spotlightFilm.synopsis && (
                  <p className="line-clamp-2 max-w-3xl text-sm text-zinc-600">
                    {spotlightFilm.synopsis}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <TrailerModalButton
                    youtubeUrl={spotlightFilm.youtube_trailer_url}
                    title={spotlightFilm.title}
                  />
                  <Link
                    href={'/films/' + (spotlightFilm.slug || spotlightFilm.id)}
                    className="rounded-lg border border-zinc-300 bg-[#F3F4F7] px-4 py-2 text-xs font-bold text-[#2C1A12] transition hover:border-[#B45309] hover:text-[#B45309] sm:text-sm"
                  >
                    View Cast &amp; Details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* RESULTS TOOLBAR & VIEW SWITCHER */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-2xl">
              {onlyFeatured
                ? 'Featured Bhutanese Films'
                : activeGenre
                  ? activeGenre + ' Films'
                  : activeEra
                    ? 'Films (' + activeEra + ')'
                    : 'All Certified Films'}
            </h2>
            <span className="rounded-full bg-[#F3F4F7] px-2.5 py-0.5 text-xs font-bold text-zinc-600">
              {totalCount}
            </span>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white p-1 shadow-2xs">
            <Link
              href={buildUrl({ view: 'grid' })}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                activeView === 'grid'
                  ? 'bg-[#2C1A12] text-amber-300'
                  : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              Grid View
            </Link>
            <Link
              href={buildUrl({ view: 'list' })}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                activeView === 'list'
                  ? 'bg-[#2C1A12] text-amber-300'
                  : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              IMDb List
            </Link>
          </div>
        </div>

        {/* EMPTY STATE OR CATALOG VIEW */}
        {films.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center">
            <p className="text-sm text-zinc-600">
              No films matched your current filter criteria.
            </p>
            <Link
              href="/films"
              className="mt-3 inline-block text-sm font-bold text-[#B45309] hover:underline"
            >
              View All Bhutanese Films &rarr;
            </Link>
          </div>
        ) : activeView === 'list' ? (
          /* IMDb NUMBERED LIST VIEW */
          <div className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs">
            {films.map((film: any, idx: number) => {
              const rank = from + idx + 1;
              return (
                <div
                  key={film.id}
                  className="flex flex-col gap-4 p-4 transition hover:bg-[#F9FBFC] sm:flex-row sm:items-center sm:p-5"
                >
                  <Link
                    href={'/films/' + (film.slug || film.id)}
                    className="relative mx-auto aspect-[2/3] w-24 shrink-0 overflow-hidden rounded-lg bg-[#2C1A12] sm:mx-0"
                  >
                    {film.poster_url ? (
                      <Image
                        src={film.poster_url}
                        alt={film.title}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center p-2 text-center font-[family-name:var(--font-oswald)] text-xs font-bold uppercase text-amber-200/80">
                        {film.title}
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-[family-name:var(--font-oswald)] text-lg font-bold text-[#B45309]">
                        {rank}.
                      </span>
                      <h3 className="font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-[#2C1A12]">
                        <Link
                          href={'/films/' + (film.slug || film.id)}
                          className="hover:text-[#B45309]"
                        >
                          {film.title}
                        </Link>
                      </h3>
                      <span className="text-xs font-bold text-zinc-500">
                        ({film.release_year})
                      </span>
                      {film.is_featured && (
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-[#B45309]">
                          Featured
                        </span>
                      )}
                    </div>

                    <p className="text-xs font-medium text-zinc-500">
                      {film.language || 'Dzongkha'}
                      {Array.isArray(film.genres) && film.genres.length > 0
                        ? ' • ' + film.genres.join(' • ')
                        : ''}
                    </p>

                    {film.synopsis && (
                      <p className="line-clamp-2 max-w-3xl text-xs leading-relaxed text-zinc-600 sm:text-sm">
                        {film.synopsis}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <TrailerModalButton
                      youtubeUrl={film.youtube_trailer_url}
                      title={film.title}
                    />
                    <Link
                      href={'/films/' + (film.slug || film.id)}
                      className="rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-bold text-[#2C1A12] transition hover:border-[#B45309] hover:text-[#B45309]"
                    >
                      Details &rsaquo;
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* COMPACT POSTER GRID VIEW (Matches Spotlight Poster Size) */
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 sm:gap-4">
            {films.map((film: any, idx: number) => (
              <ScrollReveal key={film.id} delayMs={(idx % 8) * 35}>
                <Link
                  href={'/films/' + (film.slug || film.id)}
                  className="fab-card-hover group flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs hover:border-[#B45309]/60"
                >
                  <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#2C1A12]">
                    {film.poster_url ? (
                      <Image
                        src={film.poster_url}
                        alt={film.title + ' Official Poster'}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                        className="object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center border-4 border-amber-500/15 p-4 text-center">
                        <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                          BMDB Archive
                        </span>
                        <span className="mt-2 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-amber-100">
                          {film.title}
                        </span>
                      </div>
                    )}

                    {film.is_featured && (
                      <span className="absolute left-1.5 top-1.5 rounded bg-[#D97706] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white shadow-xs">
                        Featured
                      </span>
                    )}

                    <span className="absolute right-1.5 top-1.5 rounded bg-[#2C1A12]/90 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                      {film.release_year}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-2.5">
                    <h3 className="line-clamp-2 font-[family-name:var(--font-oswald)] text-sm font-bold uppercase leading-snug text-zinc-900 group-hover:text-[#B45309]">
                      {film.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-1 text-[11px] text-zinc-500">
                      {Array.isArray(film.genres) && film.genres.length > 0
                        ? film.genres.join(' • ')
                        : film.language || 'Dzongkha'}
                    </p>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        )}

        {/* PAGINATION */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs">
          <PaginationBar
            currentPage={currentPage}
            totalPages={totalPages}
            basePath="/films"
            queryParams={{
              q: searchQuery,
              era: activeEra,
              genre: activeGenre,
              sort: activeSort !== 'newest' ? activeSort : '',
              view: activeView !== 'grid' ? activeView : '',
              featured: onlyFeatured ? '1' : '',
            }}
          />
        </div>
      </div>
    </div>
  );
}
