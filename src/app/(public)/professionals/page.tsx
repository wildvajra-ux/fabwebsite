import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { createServerSupabase } from '@/lib/supabase/server';
import { ScrollReveal } from '@/components/public/ScrollReveal';
import { PaginationBar } from '@/components/public/PaginationBar';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Bhutanese Film Professionals Directory — Hire Verified Talent',
  description:
    'Browse and hire verified Bhutanese film directors, actors, producers, cinematographers, editors, and sound engineers registered with the Film Association of Bhutan.',
};

const ROLES = [
  'All',
  'Director',
  'Actor',
  'Producer',
  'Cinematographer',
  'Editor',
  'Writer',
  'Music',
  'Sound',
  'Makeup',
];

const QUICK_TABS = [
  { label: 'All Talent', role: '' },
  { label: 'Directors', role: 'Director' },
  { label: 'Actors & Performers', role: 'Actor' },
  { label: 'Producers', role: 'Producer' },
  { label: 'Cinematographers', role: 'Cinematographer' },
  { label: 'Editors', role: 'Editor' },
  { label: 'Music & Sound', role: 'Music' },
];

const SORT_OPTIONS = [
  { label: 'Featured & A–Z', value: 'featured' },
  { label: 'Name (A – Z)', value: 'az' },
  { label: 'Name (Z – A)', value: 'za' },
];

const PROS_PAGE_SIZE = 24;

export default async function FilmProfessionalsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    role?: string;
    sort?: string;
    view?: string;
    page?: string;
  }>;
}) {
  const { q, role, sort, view, page } = await searchParams;
  const searchQuery = q?.trim() || '';
  const activeRole = role && role !== 'All' ? role : '';
  const activeSort = sort || 'featured';
  const activeView = view === 'list' ? 'list' : 'grid';
  const currentPage = Math.max(1, Number(page) || 1);
  const from = (currentPage - 1) * PROS_PAGE_SIZE;
  const to = from + PROS_PAGE_SIZE - 1;

  const supabase = await createServerSupabase();
  let query = supabase
    .from('film_professionals')
    .select(
      `
      id,
      slug,
      display_name,
      professional_category,
      bio_summary,
      profile_pic_url,
      is_featured,
      film_credits (
        films ( id, slug, title, release_year )
      )
    `,
      { count: 'exact' }
    )
    .eq('is_published', true)
    .not('member_id', 'is', null);

  if (searchQuery) {
    query = query.or(
      'display_name.ilike.%' +
        searchQuery +
        '%,professional_category.ilike.%' +
        searchQuery +
        '%'
    );
  }

  if (activeRole) {
    query = query.ilike('professional_category', '%' + activeRole + '%');
  }

  if (activeSort === 'az') {
    query = query.order('display_name', { ascending: true });
  } else if (activeSort === 'za') {
    query = query.order('display_name', { ascending: false });
  } else {
    query = query
      .order('is_featured', { ascending: false })
      .order('display_name', { ascending: true });
  }

  const { data: prosData, count } = await query.range(from, to);
  const professionals = (prosData || []).map((pro: any) => {
    const uniqueFilmsMap = new Map<string, any>();
    (pro.film_credits || []).forEach((fc: any) => {
      if (fc?.films?.id && !uniqueFilmsMap.has(fc.films.id)) {
        uniqueFilmsMap.set(fc.films.id, fc.films);
      }
    });
    const knownFor = Array.from(uniqueFilmsMap.values())
      .sort((a, b) => (b.release_year || 0) - (a.release_year || 0))
      .slice(0, 2);
    return { ...pro, knownFor };
  });

  const totalCount = count || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PROS_PAGE_SIZE));

  function buildUrl(overrides: Record<string, string>) {
    const params = new URLSearchParams();
    const merged: Record<string, string> = {
      q: searchQuery,
      role: activeRole,
      sort: activeSort !== 'featured' ? activeSort : '',
      view: activeView !== 'grid' ? activeView : '',
      ...overrides,
    };
    Object.entries(merged).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    const qs = params.toString();
    return qs ? '/professionals?' + qs : '/professionals';
  }

  const directoryJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Bhutanese Film Professionals Directory',
    numberOfItems: totalCount,
    itemListElement: professionals.map((pro: any, index: number) => ({
      '@type': 'ListItem',
      position: from + index + 1,
      item: {
        '@type': 'Person',
        name: pro.display_name,
        jobTitle: pro.professional_category || 'Film Professional',
        image: pro.profile_pic_url || undefined,
      },
    })),
  };
  return (
    <div className="bg-[#F9FBFC] pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(directoryJsonLd) }}
      />

      {/* 1. DARK ESPRESSO CASTING HERO */}
      <section className="bg-[#2C1A12] pb-10 pt-8 text-white sm:pb-12 sm:pt-10">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Verified Industry Talent • BMDB Casting &amp; Crew Directory
              </span>
              <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-white sm:text-5xl">
                Bhutanese Film Professionals
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-amber-100/80 sm:text-base">
                Official directory for production houses, corporate agencies,
                and government institutions to discover and hire certified
                Bhutanese film talent.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-right">
                <p className="font-[family-name:var(--font-oswald)] text-2xl font-bold text-amber-300">
                  {totalCount}
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-100/70">
                  {totalCount === 1
                    ? 'Verified Professional'
                    : 'Verified Professionals'}
                </p>
              </div>
            </div>
          </div>

          {/* Search, Craft & Sort Form */}
          <form
            method="GET"
            action="/professionals"
            className="mt-6 grid gap-3 rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-xs sm:grid-cols-12"
          >
            {activeView === 'list' && (
              <input type="hidden" name="view" value="list" />
            )}

            <div className="sm:col-span-5">
              <label htmlFor="pro-search" className="sr-only">
                Search professional name or craft
              </label>
              <input
                id="pro-search"
                type="text"
                name="q"
                defaultValue={searchQuery}
                placeholder="Search actor, director, cinematographer, editor..."
                className="w-full rounded-lg border border-white/20 bg-[#1F120C] px-3.5 py-2.5 text-sm text-white placeholder:text-amber-100/45 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="pro-role" className="sr-only">
                Filter by Role
              </label>
              <select
                id="pro-role"
                name="role"
                defaultValue={activeRole || 'All'}
                className="w-full rounded-lg border border-white/20 bg-[#1F120C] px-3 py-2.5 text-sm font-medium text-white focus:border-amber-400 focus:outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r === 'All' ? 'All Roles & Crafts' : r}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="pro-sort" className="sr-only">
                Sort professionals
              </label>
              <select
                id="pro-sort"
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
              {(searchQuery || activeRole) && (
                <Link
                  href="/professionals"
                  className="flex items-center justify-center rounded-lg border border-white/25 bg-white/10 px-3 py-2.5 text-xs font-bold text-white hover:bg-white/20"
                >
                  Reset
                </Link>
              )}
            </div>
          </form>

          {/* One-Click Department Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {QUICK_TABS.map((tab) => {
              const isSelected = activeRole === tab.role && !searchQuery;
              return (
                <Link
                  key={tab.label}
                  href={buildUrl({ role: tab.role, page: '1' })}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    isSelected
                      ? 'bg-[#D97706] text-white'
                      : 'border border-white/20 bg-white/5 text-amber-100 hover:bg-white/15'
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      {/* 2. MAIN DIRECTORY CONTAINER */}
      <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-8 lg:px-12">
        {/* Results Toolbar & View Switcher */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-2xl">
              {activeRole ? activeRole + ' Directory' : 'All Certified Talent'}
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

        {/* Empty State or Directory Views */}
        {professionals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center">
            <p className="text-sm text-zinc-600">
              No film professionals matched your current filter.
            </p>
            <Link
              href="/professionals"
              className="mt-3 inline-block text-sm font-bold text-[#B45309] hover:underline"
            >
              View All Professionals &rarr;
            </Link>
          </div>
        ) : activeView === 'list' ? (
          /* IMDb NUMBERED CASTING LIST VIEW */
          <div className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs">
            {professionals.map((pro: any, idx: number) => {
              const rank = from + idx + 1;
              return (
                <div
                  key={pro.id}
                  className="flex flex-col gap-4 p-4 transition hover:bg-[#F9FBFC] sm:flex-row sm:items-center sm:p-5"
                >
                  <Link
                    href={'/professionals/' + (pro.slug || pro.id)}
                    className="relative mx-auto h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-amber-600/30 bg-[#F3F4F7] sm:mx-0"
                  >
                    {pro.profile_pic_url ? (
                      <Image
                        src={pro.profile_pic_url}
                        alt={pro.display_name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-[family-name:var(--font-oswald)] text-xl font-bold text-[#2C1A12]">
                        {pro.display_name?.charAt(0) || 'F'}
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
                          href={'/professionals/' + (pro.slug || pro.id)}
                          className="hover:text-[#B45309]"
                        >
                          {pro.display_name}
                        </Link>
                      </h3>
                      <span className="rounded bg-[#F3F4F7] px-2.5 py-0.5 text-xs font-bold text-[#B45309]">
                        {pro.professional_category || 'Film Professional'}
                      </span>
                      {pro.is_featured && (
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-[#B45309]">
                          Featured
                        </span>
                      )}
                    </div>

                    {pro.knownFor.length > 0 && (
                      <p className="text-xs text-zinc-600">
                        <span className="font-bold text-[#2C1A12]">
                          Known for:{' '}
                        </span>
                        {pro.knownFor.map((film: any, i: number) => (
                          <span key={film.id}>
                            <Link
                              href={'/films/' + (film.slug || film.id)}
                              className="font-semibold text-[#B45309] hover:underline"
                            >
                              {film.title} ({film.release_year})
                            </Link>
                            {i < pro.knownFor.length - 1 ? ', ' : ''}
                          </span>
                        ))}
                      </p>
                    )}

                    {pro.bio_summary && (
                      <p className="line-clamp-2 max-w-3xl text-xs leading-relaxed text-zinc-500 sm:text-sm">
                        {pro.bio_summary}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0">
                    <Link
                      href={'/professionals/' + (pro.slug || pro.id)}
                      className="inline-flex items-center justify-center rounded-lg bg-[#2C1A12] px-4 py-2 text-xs font-bold text-amber-300 transition hover:bg-[#B45309] hover:text-white"
                    >
                      Profile &amp; Hire &rsaquo;
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* UNIFORM COMPACT TALENT GRID */
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 sm:gap-5">
            {professionals.map((pro: any, idx: number) => (
              <ScrollReveal key={pro.id} delayMs={(idx % 6) * 40}>
                <div className="fab-card-hover relative flex h-full flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 text-center shadow-xs hover:border-[#B45309]/60">
                  {pro.is_featured && (
                    <span className="absolute right-2.5 top-2.5 rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#B45309]">
                      Featured
                    </span>
                  )}

                  <div>
                    <Link
                      href={'/professionals/' + (pro.slug || pro.id)}
                      className="relative mx-auto block h-20 w-20 overflow-hidden rounded-full border-2 border-amber-600/30 bg-[#F3F4F7]"
                    >
                      {pro.profile_pic_url ? (
                        <Image
                          src={pro.profile_pic_url}
                          alt={pro.display_name}
                          fill
                          sizes="80px"
                          className="object-cover transition duration-300 hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center font-[family-name:var(--font-oswald)] text-xl font-bold text-[#2C1A12]">
                          {pro.display_name?.charAt(0) || 'F'}
                        </div>
                      )}
                    </Link>

                    <h3 className="mt-3 line-clamp-1 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-zinc-900">
                      <Link
                        href={'/professionals/' + (pro.slug || pro.id)}
                        className="hover:text-[#B45309]"
                      >
                        {pro.display_name}
                      </Link>
                    </h3>

                    <p className="mt-0.5 line-clamp-1 text-[11px] font-bold text-[#B45309]">
                      {pro.professional_category || 'Film Professional'}
                    </p>

                    <p className="mt-2 min-h-[2.25rem] line-clamp-2 text-[11px] leading-relaxed text-zinc-500">
                      {pro.knownFor.length > 0
                        ? 'Known for: ' +
                          pro.knownFor.map((f: any) => f.title).join(', ')
                        : pro.bio_summary ||
                          'Verified Film Association of Bhutan Member'}
                    </p>
                  </div>

                  <Link
                    href={'/professionals/' + (pro.slug || pro.id)}
                    className="mt-3.5 block w-full rounded-lg bg-[#F3F4F7] py-2 text-xs font-bold text-[#2C1A12] transition hover:bg-[#2C1A12] hover:text-amber-300"
                  >
                    Profile &amp; Hire &rsaquo;
                  </Link>
                </div>
              </ScrollReveal>
            ))}
          </div>
        )}

        {/* Pagination */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs">
          <PaginationBar
            currentPage={currentPage}
            totalPages={totalPages}
            basePath="/professionals"
            queryParams={{
              q: searchQuery,
              role: activeRole,
              sort: activeSort !== 'featured' ? activeSort : '',
              view: activeView !== 'grid' ? activeView : '',
            }}
          />
        </div>
      </div>
    </div>
  );
}
