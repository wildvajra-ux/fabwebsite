import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { createServerSupabase } from '@/lib/supabase/server';
import { ScrollReveal } from '@/components/public/ScrollReveal';
import { PaginationBar } from '@/components/public/PaginationBar';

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

const FILMS_PAGE_SIZE = 20;

export default async function BhutanFilmsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; era?: string; genre?: string; page?: string }>;
}) {
  const { q, era, genre, page } = await searchParams;
  const searchQuery = q?.trim() || '';
  const activeEra = era || '';
  const activeGenre = genre && genre !== 'All' ? genre : '';
  const currentPage = Math.max(1, Number(page) || 1);
  const from = (currentPage - 1) * FILMS_PAGE_SIZE;
  const to = from + FILMS_PAGE_SIZE - 1;

  const supabase = await createServerSupabase();
  let query = supabase
    .from('films')
    .select(
      'id, slug, title, release_year, genres, language, release_status, poster_url',
      { count: 'exact' }
    )
    .order('release_year', { ascending: false })
    .order('title', { ascending: true })
    .range(from, to);

  if (searchQuery) {
    query = query.ilike('title', `%${searchQuery}%`);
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

  const { data: filmsData, count } = await query;
  const films = filmsData || [];
  const totalPages = Math.max(1, Math.ceil((count || 0) / FILMS_PAGE_SIZE));

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      {/* Header */}
      <div className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Bhutan Movie Database (BMDB) • 1989 – Present
        </span>
        <div className="mt-1">
          <h1 className="font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
            Bhutan Films Archive
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
            Browse certified Bhutanese feature films, documentaries, and cinematic milestones across decades.
          </p>
        </div>
        {/* Fast Server-Driven Search & Filter Bar */}
        <form
          method="GET"
          action="/films"
          className="mt-6 grid gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs sm:grid-cols-12"
        >
          <div className="sm:col-span-5">
            <label htmlFor="film-search" className="sr-only">
              Search film title
            </label>
            <input
              id="film-search"
              type="text"
              name="q"
              defaultValue={searchQuery}
              placeholder="Search Bhutanese film title..."
              className="w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#B45309] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="film-era" className="sr-only">
              Filter by Era
            </label>
            <select
              id="film-era"
              name="era"
              defaultValue={activeEra}
              className="w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm font-medium text-zinc-800 focus:border-[#B45309] focus:bg-white focus:outline-none"
            >
              {ERAS.map((item) => (
                <option key={item.label} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="film-genre" className="sr-only">
              Filter by Genre
            </label>
            <select
              id="film-genre"
              name="genre"
              defaultValue={activeGenre || 'All'}
              className="w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm font-medium text-zinc-800 focus:border-[#B45309] focus:bg-white focus:outline-none"
            >
              {GENRES.map((g) => (
                <option key={g} value={g}>
                  {g === 'All' ? 'All Genres' : g}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 sm:col-span-2">
            <button
              type="submit"
              className="flex-1 rounded-lg bg-[#2C1A12] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#B45309]"
            >
              Filter
            </button>
            {(searchQuery || activeEra || activeGenre) && (
              <Link
                href="/films"
                className="flex items-center justify-center rounded-lg border border-zinc-300 bg-[#F3F4F7] px-3 py-2.5 text-xs font-bold text-zinc-700 hover:bg-zinc-200"
              >
                Reset
              </Link>
            )}
          </div>
        </form>
      </div>

      {/* Films Grid */}
      {films.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="text-sm text-zinc-600">
            No films matched your current filter criteria.
          </p>
          <Link
            href="/films"
            className="mt-3 inline-block text-sm font-bold text-[#B45309] hover:underline"
          >
            View All Bhutanese Films →
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-6">
          {films.map((film: any, idx: number) => (
            <ScrollReveal key={film.id} delayMs={(idx % 5) * 45}>
              <Link
                href={`/films/${film.slug}`}
                className="fab-card-hover group flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs hover:border-[#B45309]/60"
              >
                <div className="relative aspect-[2/3] w-full bg-[#2C1A12]">
                  {film.poster_url ? (
                    <Image
                      src={film.poster_url}
                      alt={`${film.title} (${film.release_year}) Official Poster`}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center p-4 text-center">
                      <span className="font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-amber-200/80">
                        {film.title}
                      </span>
                      <span className="mt-1 text-[11px] text-amber-100/50">
                        BMDB Archive
                      </span>
                    </div>
                  )}
                  <span className="absolute right-2 top-2 rounded-md bg-[#2C1A12]/90 px-2 py-0.5 text-xs font-bold text-amber-300">
                    {film.release_year}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <h2 className="line-clamp-2 font-[family-name:var(--font-oswald)] text-base font-bold uppercase leading-snug text-zinc-900 group-hover:text-[#B45309]">
                    {film.title}
                  </h2>
                  <p className="mt-2 line-clamp-1 text-xs text-zinc-500">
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

      <div className="mt-8 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs">
        <PaginationBar
          currentPage={currentPage}
          totalPages={totalPages}
          basePath="/films"
          queryParams={{
            q: searchQuery,
            era: activeEra,
            genre: activeGenre,
          }}
        />
      </div>
    </div>
  );
}
