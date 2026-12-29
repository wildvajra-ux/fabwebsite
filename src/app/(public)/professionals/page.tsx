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
  'Sound',
  'Makeup',
];

const PROS_PAGE_SIZE = 20;

export default async function FilmProfessionalsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string; page?: string }>;
}) {
  const { q, role, page } = await searchParams;
  const searchQuery = q?.trim() || '';
  const activeRole = role && role !== 'All' ? role : '';
  const currentPage = Math.max(1, Number(page) || 1);
  const from = (currentPage - 1) * PROS_PAGE_SIZE;
  const to = from + PROS_PAGE_SIZE - 1;

  const supabase = await createServerSupabase();
  let query = supabase
    .from('film_professionals')
    .select(
      'id, slug, display_name, professional_category, bio_summary, profile_pic_url, is_featured',
      { count: 'exact' }
    )
    .eq('is_published', true)
    .not('member_id', 'is', null)
    .order('is_featured', { ascending: false })
    .order('display_name', { ascending: true })
    .range(from, to);


  if (searchQuery) {
    query = query.ilike('display_name', `%${searchQuery}%`);
  }

  if (activeRole) {
    query = query.ilike('professional_category', `%${activeRole}%`);
  }

  const { data: prosData, count } = await query;
  const professionals = prosData || [];
  const totalPages = Math.max(1, Math.ceil((count || 0) / PROS_PAGE_SIZE));


  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      {/* Header */}
      <div className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Verified Industry Talent • 250+ Registered Members
        </span>
        <div className="mt-1">
          <h1 className="font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
            Bhutanese Film Professionals
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
            Official directory for production houses, corporate agencies, and government institutions to discover and hire certified Bhutanese film talent.
          </p>
        </div>

        {/* Fast Server-Driven Search & Role Filter */}
        <form
          method="GET"
          action="/professionals"
          className="mt-6 grid gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs sm:grid-cols-12"
        >
          <div className="sm:col-span-6">
            <label htmlFor="pro-search" className="sr-only">
              Search professional name
            </label>
            <input
              id="pro-search"
              type="text"
              name="q"
              defaultValue={searchQuery}
              placeholder="Search actor, director, cinematographer, editor..."
              className="w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#B45309] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="pro-role" className="sr-only">
              Filter by Role
            </label>
            <select
              id="pro-role"
              name="role"
              defaultValue={activeRole || 'All'}
              className="w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm font-medium text-zinc-800 focus:border-[#B45309] focus:bg-white focus:outline-none"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r === 'All' ? 'All Roles & Crafts' : r}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 sm:col-span-2">
            <button
              type="submit"
              className="flex-1 rounded-lg bg-[#2C1A12] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#B45309]"
            >
              Search
            </button>
            {(searchQuery || activeRole) && (
              <Link
                href="/professionals"
                className="flex items-center justify-center rounded-lg border border-zinc-300 bg-[#F3F4F7] px-3 py-2.5 text-xs font-bold text-zinc-700 hover:bg-zinc-200"
              >
                Reset
              </Link>
            )}
          </div>
        </form>
      </div>

      {/* Professionals Grid */}
      {professionals.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="text-sm text-zinc-600">
            No film professionals matched your current filter.
          </p>
          <Link
            href="/professionals"
            className="mt-3 inline-block text-sm font-bold text-[#B45309] hover:underline"
          >
            View All Professionals →
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-6">
          {professionals.map((pro: any, idx: number) => (
            <ScrollReveal key={pro.id} delayMs={(idx % 5) * 45}>
              <div className="fab-card-hover flex h-full flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 text-center shadow-xs hover:border-[#B45309]/60">
                <div>
                  <div className="relative mx-auto h-24 w-24 overflow-hidden rounded-full border-2 border-amber-600/30 bg-[#F3F4F7]">
                    {pro.profile_pic_url ? (
                      <Image
                        src={pro.profile_pic_url}
                        alt={pro.display_name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-[family-name:var(--font-oswald)] text-2xl font-bold text-[#2C1A12]">
                        {pro.display_name?.charAt(0) || 'F'}
                      </div>
                    )}
                  </div>

                  <h2 className="mt-3.5 font-[family-name:var(--font-oswald)] text-lg font-bold uppercase leading-snug text-zinc-900">
                    {pro.display_name}
                  </h2>

                  <p className="mt-1 text-xs font-bold text-[#B45309]">
                    {pro.professional_category || 'Film Professional'}
                  </p>

                  {pro.bio_summary && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-500">
                      {pro.bio_summary}
                    </p>
                  )}
                </div>

                <Link
                  href={`/professionals/${pro.slug}`}
                  className="mt-4 block w-full rounded-lg bg-[#F3F4F7] py-2.5 text-xs font-bold text-[#2C1A12] transition hover:bg-[#2C1A12] hover:text-white"
                >
                  Profile &amp; Hire →
                </Link>
              </div>
            </ScrollReveal>
          ))}
        </div>
      )}

      <div className="mt-8 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs">
        <PaginationBar
          currentPage={currentPage}
          totalPages={totalPages}
          basePath="/professionals"
          queryParams={{
            q: searchQuery,
            role: activeRole,
          }}
        />
      </div>
    </div>
  );
}

