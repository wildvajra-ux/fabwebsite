import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { createServerSupabase } from '@/lib/supabase/server';
import { RecentlyViewedFilms } from '@/components/public/RecentlyViewedFilms';
import { TrailerModalButton } from '@/components/public/TrailerModalButton';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      slug
    );
  const supabase = await createServerSupabase();
  const { data: film } = await supabase
    .from('films')
    .select('title, release_year, synopsis, poster_url, language')
    .eq(isUuid ? 'id' : 'slug', slug)
    .single();

  if (!film) {
    return { title: 'Film Not Found' };
  }

  const description =
    film.synopsis?.slice(0, 160) ||
    `${film.title} (${film.release_year}) — Official Bhutan Movie Database (BMDB) record by the Film Association of Bhutan.`;

  return {
    title: `${film.title} (${film.release_year}) — Bhutanese Film`,
    description,
    openGraph: {
      title: `${film.title} (${film.release_year}) | BMDB`,
      description,
      images: film.poster_url ? [film.poster_url] : ['/logo.png'],
    },
  };
}

export default async function FilmDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      slug
    );
  const supabase = await createServerSupabase();

  const { data: film } = await supabase
    .from('films')
    .select('*, production_companies ( company_name )')
    .eq(isUuid ? 'id' : 'slug', slug)
    .single();

  if (!film) {
    notFound();
  }

  const { data: creditsData } = await supabase
    .from('film_credits')
    .select(
      `
      id,
      credit_role,
      character_name,
      billing_order,
      film_professionals (
        id,
        slug,
        display_name,
        professional_category,
        profile_pic_url
      )
    `
    )
    .eq('film_id', film.id)
    .order('billing_order', { ascending: true });

  const groupedCreditsMap = (creditsData || []).reduce(
    (acc: Record<string, any>, credit: any) => {
      const pro = credit.film_professionals;
      if (!pro?.id) return acc;

      const rawChar = credit.character_name?.trim() || '';
      const isGenericRoleLabel =
        !rawChar ||
        /^actor$|^actress$|^producer$|^director$/i.test(rawChar) ||
        rawChar.toLowerCase() === String(credit.credit_role || '').toLowerCase();

      const roleText = isGenericRoleLabel
        ? credit.credit_role
        : `${credit.credit_role} (${rawChar})`;

      if (!acc[pro.id]) {
        acc[pro.id] = {
          id: pro.id,
          professional: pro,
          roles: roleText ? [roleText] : [],
          rawRoles: credit.credit_role ? [credit.credit_role] : [],
        };
      } else {
        if (roleText && !acc[pro.id].roles.includes(roleText)) {
          acc[pro.id].roles.push(roleText);
        }
        if (
          credit.credit_role &&
          !acc[pro.id].rawRoles.includes(credit.credit_role)
        ) {
          acc[pro.id].rawRoles.push(credit.credit_role);
        }
      }

      return acc;
    },
    {}
  );

  const credits = Object.values(groupedCreditsMap);

  const directors = credits.filter((c: any) =>
    c.rawRoles.some((r: string) => /director/i.test(r) && !/assistant/i.test(r))
  );
  const writers = credits.filter((c: any) =>
    c.rawRoles.some((r: string) => /writer|screenplay|story|script/i.test(r))
  );
  const producers = credits.filter((c: any) =>
    c.rawRoles.some(
      (r: string) => /producer/i.test(r) && !/executive|line/i.test(r)
    )
  );
  const stars = credits
    .filter((c: any) =>
      c.rawRoles.some((r: string) => /actor|actress|cast/i.test(r))
    )
    .slice(0, 3);

  const primaryGenres = Array.isArray(film.genres) ? film.genres : [];
  let similarQuery = supabase
    .from('films')
    .select('id, slug, title, release_year, poster_url, language, genres')
    .neq('id', film.id)
    .order('release_year', { ascending: false })
    .limit(4);

  if (primaryGenres.length > 0) {
    similarQuery = similarQuery.overlaps('genres', primaryGenres);
  }

  const { data: similarMoviesData } = await similarQuery;
  const similarMovies = similarMoviesData || [];

  const movieJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    name: film.title,
    dateCreated: String(film.release_year),
    inLanguage: film.language || 'Dzongkha',
    genre: primaryGenres.length ? primaryGenres : undefined,
    description: film.synopsis || undefined,
    image: film.poster_url || '/logo.png',
    countryOfOrigin: {
      '@type': 'Country',
      name: 'Bhutan',
    },
  };

  const exploreCards = [
    {
      title: 'Now Showing in Bhutan',
      subtitle: 'Check current theatrical screenings & showtimes across Bhutan.',
      href: '/theatres',
      badge: 'Cinema Guide',
      accent: 'from-[#2C1A12] to-[#4A3228]',
    },
    {
      title: 'National Film Awards',
      subtitle: 'Explore BICMA & FAB award-winning films and filmmakers.',
      href: '/awards',
      badge: 'Honours',
      accent: 'from-[#78350F] to-[#B45309]',
    },
    {
      title: 'Bhutan Film Professionals',
      subtitle: 'Browse directors, actors, and crew in the BMDB directory.',
      href: '/professionals',
      badge: 'BMDB Talent',
      accent: 'from-[#1E293B] to-[#334155]',
    },
    {
      title: 'Hire Bhutanese Crew & Cast',
      subtitle: 'Book verified local talent for films, ads, and productions.',
      href: '/professionals',
      badge: 'Production Services',
      accent: 'from-[#2C1A12] to-[#78350F]',
    },

  ];
  return (
    <div className="bg-[#F9FBFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(movieJsonLd) }}
      />

      {/* 1. DARK ESPRESSO CINEMATIC HERO */}
      <section className="bg-[#2C1A12] pb-10 pt-6 text-white sm:pb-12 sm:pt-8">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-2 text-xs font-medium text-amber-100/70"
          >
            <Link href="/" className="hover:text-amber-300">
              Home
            </Link>
            <span>/</span>
            <Link href="/films" className="hover:text-amber-300">
              Bhutan Films (BMDB)
            </Link>
            <span>/</span>
            <span className="text-amber-300">{film.title}</span>
          </nav>

          {/* Title & Metadata Bar */}
          <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h1 className="font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-white sm:text-5xl">
                {film.title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2.5 text-xs font-medium text-amber-100/80 sm:text-sm">
                <span className="font-bold text-amber-300">
                  {film.release_year}
                </span>
                <span>•</span>
                <span>{film.language || 'Dzongkha'}</span>
                {film.release_status && (
                  <>
                    <span>•</span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs capitalize text-amber-200">
                      {film.release_status.replace(/_/g, ' ')}
                    </span>
                  </>
                )}
                {film.production_companies?.company_name && (
                  <>
                    <span>•</span>
                    <span>{film.production_companies.company_name}</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <TrailerModalButton
                youtubeUrl={film.youtube_trailer_url}
                title={film.title}
              />
              <Link
                href="/films"
                className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/15 sm:text-sm"
              >
                All Films
              </Link>
            </div>
          </div>

          {/* Balanced Compact Hero Layout */}
          <div className="flex flex-col gap-6 border-t border-white/10 pt-6 md:flex-row md:items-start lg:gap-8">
            {/* Compact Fixed-Width Poster */}
            <div className="mx-auto w-44 shrink-0 sm:w-52 md:mx-0">
              <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-white/15 bg-[#1F120C] shadow-lg">
                {film.poster_url ? (
                  <Image
                    src={film.poster_url}
                    alt={`${film.title} (${film.release_year}) Poster`}
                    fill
                    priority
                    sizes="208px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center p-4 text-center">
                    <span className="font-[family-name:var(--font-oswald)] text-lg font-bold uppercase text-amber-200">
                      {film.title}
                    </span>
                    <span className="mt-1 text-xs text-amber-100/60">
                      {film.release_year}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Center Info Column (Tightly Stacked — No Empty Gaps) */}
            <div className="flex-1 space-y-4">
              {primaryGenres.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {primaryGenres.map((g: string) => (
                    <Link
                      key={g}
                      href={`/films?genre=${encodeURIComponent(g)}`}
                      className="rounded-full border border-white/25 bg-white/5 px-3 py-1 text-xs font-semibold text-white transition hover:border-amber-400 hover:bg-amber-500/20 hover:text-amber-200"
                    >
                      {g}
                    </Link>
                  ))}
                </div>
              )}

              {film.synopsis && (
                <p className="max-w-2xl text-sm leading-relaxed text-amber-50/90">
                  {film.synopsis}
                </p>
              )}

              <div className="max-w-2xl divide-y divide-white/10 border-t border-white/10 text-sm">
                {directors.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 py-2">
                    <span className="w-20 shrink-0 font-bold text-white">
                      Director
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-amber-300">
                      {directors.map((d: any, idx: number) => (
                        <span key={d.id} className="inline-flex items-center gap-2">
                          <Link
                            href={`/professionals/${d.professional.slug || d.professional.id}`}
                            className="hover:underline"
                          >
                            {d.professional.display_name}
                          </Link>
                          {idx < directors.length - 1 && (
                            <span className="text-white/30">•</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {stars.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 py-2">
                    <span className="w-20 shrink-0 font-bold text-white">
                      Stars
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-amber-300">
                      {stars.map((s: any, idx: number) => (
                        <span key={s.id} className="inline-flex items-center gap-2">
                          <Link
                            href={`/professionals/${s.professional.slug || s.professional.id}`}
                            className="hover:underline"
                          >
                            {s.professional.display_name}
                          </Link>
                          {idx < stars.length - 1 && (
                            <span className="text-white/30">•</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-1">
                <Link
                  href="/professionals"
                  className="inline-flex items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3.5 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-500/20"
                >
                  Hire Cast &amp; Crew via FAB &rsaquo;
                </Link>
              </div>
            </div>

            {/* Right Trailer Preview Thumbnail Card (Click opens centered Modal) */}
            {film.youtube_trailer_url && (
              <div className="w-full shrink-0 md:w-72 lg:w-80">
                <TrailerModalButton
                  youtubeUrl={film.youtube_trailer_url}
                  title={film.title}
                  posterUrl={film.poster_url}
                  variant="card"
                />
              </div>
            )}
          </div>

        </div>
      </section>
      {/* 2. MAIN 2-COLUMN ASYMMETRIC BODY */}
      <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* LEFT MAIN COLUMN (8 cols) */}
          <div className="space-y-12 lg:col-span-8">
            {/* OFFICIAL POSTERS & ARTWORK (Shown when 2+ posters exist) */}
            {Array.isArray(film.additional_posters) &&
              film.additional_posters.length > 0 && (
                <section aria-labelledby="posters-gallery-heading">
                  <div className="mb-5 flex items-center justify-between">
                    <h2
                      id="posters-gallery-heading"
                      className="border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12]"
                    >
                      Posters &amp; Artwork (
                      {(film.poster_url ? 1 : 0) +
                        film.additional_posters.length}
                      )
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {[
                      ...(film.poster_url ? [film.poster_url] : []),
                      ...film.additional_posters,
                    ].map((posterSrc: string, idx: number) => (
                      <a
                        key={posterSrc + idx}
                        href={posterSrc}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="fab-card-hover group relative aspect-[2/3] overflow-hidden rounded-xl border border-zinc-200 bg-[#2C1A12] shadow-2xs hover:border-[#B45309]"
                      >
                        <Image
                          src={posterSrc}
                          alt={`${film.title} — Official Poster ${idx + 1}`}
                          fill
                          sizes="(max-width: 640px) 50vw, 33vw"
                          className="object-cover transition duration-300 group-hover:scale-105"
                        />
                        <span className="absolute bottom-2 left-2 rounded bg-[#2C1A12]/90 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-300">
                          {idx === 0 ? 'Main Poster' : `Poster ${idx + 1}`}
                        </span>
                      </a>
                    ))}
                  </div>
                </section>
              )}

            {/* TOP CAST & CREW */}
            <section aria-labelledby="top-cast-heading">
              <div className="mb-5 flex items-center justify-between">
                <h2
                  id="top-cast-heading"
                  className="border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12]"
                >
                  Top Cast &amp; Crew
                </h2>
                <span className="text-xs font-semibold text-zinc-500">
                  {credits.length} {credits.length === 1 ? 'credit' : 'credits'}
                </span>
              </div>

              {credits.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
                  Cast and crew credits for <strong>{film.title}</strong> are
                  being verified by the FAB Secretariat.
                </div>
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {credits.map((item: any) => {
                      const pro = item.professional;
                      if (!pro) return null;
                      return (
                        <Link
                          key={item.id}
                          href={`/professionals/${pro.slug || pro.id}`}
                          className="fab-card-hover flex items-center gap-4 rounded-xl border border-zinc-200 bg-white p-3.5 shadow-2xs hover:border-[#B45309]/60"
                        >
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-amber-700/25 bg-[#F3F4F7]">
                            {pro.profile_pic_url ? (
                              <Image
                                src={pro.profile_pic_url}
                                alt={pro.display_name}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center font-[family-name:var(--font-oswald)] text-lg font-bold text-[#2C1A12]">
                                {pro.display_name?.charAt(0) || 'F'}
                              </div>
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-zinc-900">
                              {pro.display_name}
                            </p>
                            <p className="line-clamp-2 text-xs font-semibold text-[#B45309]">
                              {item.roles.join(', ')}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  {(directors.length > 0 ||
                    writers.length > 0 ||
                    producers.length > 0) && (
                    <div className="mt-6 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white px-5">
                      {directors.length > 0 && (
                        <div className="flex flex-wrap items-baseline gap-3 py-3.5 text-sm">
                          <span className="w-24 shrink-0 font-bold text-[#2C1A12]">
                            Director
                          </span>
                          <div className="flex flex-wrap gap-x-2 gap-y-1 font-medium text-[#B45309]">
                            {directors.map((d: any, i: number) => (
                              <span key={d.id}>
                                <Link
                                  href={`/professionals/${d.professional.slug || d.professional.id}`}
                                  className="hover:underline"
                                >
                                  {d.professional.display_name}
                                </Link>
                                {i < directors.length - 1 && (
                                  <span className="ml-2 text-zinc-300">•</span>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {writers.length > 0 && (
                        <div className="flex flex-wrap items-baseline gap-3 py-3.5 text-sm">
                          <span className="w-24 shrink-0 font-bold text-[#2C1A12]">
                            Writers
                          </span>
                          <div className="flex flex-wrap gap-x-2 gap-y-1 font-medium text-[#B45309]">
                            {writers.map((w: any, i: number) => (
                              <span key={w.id}>
                                <Link
                                  href={`/professionals/${w.professional.slug || w.professional.id}`}
                                  className="hover:underline"
                                >
                                  {w.professional.display_name}
                                </Link>
                                {i < writers.length - 1 && (
                                  <span className="ml-2 text-zinc-300">•</span>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {producers.length > 0 && (
                        <div className="flex flex-wrap items-baseline gap-3 py-3.5 text-sm">
                          <span className="w-24 shrink-0 font-bold text-[#2C1A12]">
                            Producers
                          </span>
                          <div className="flex flex-wrap gap-x-2 gap-y-1 font-medium text-[#B45309]">
                            {producers.map((p: any, i: number) => (
                              <span key={p.id}>
                                <Link
                                  href={`/professionals/${p.professional.slug || p.professional.id}`}
                                  className="hover:underline"
                                >
                                  {p.professional.display_name}
                                </Link>
                                {i < producers.length - 1 && (
                                  <span className="ml-2 text-zinc-300">•</span>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </section>

            {/* SYNOPSIS */}
            <section
              aria-labelledby="synopsis-heading"
              className="border-t border-zinc-200 pt-10"
            >
              <h2
                id="synopsis-heading"
                className="mb-4 border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12]"
              >
                Synopsis
              </h2>

              <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-2xs">
                <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700 sm:text-base">
                  {film.synopsis ||
                    'Official synopsis for this Bhutanese film is being updated in the Bhutan Movie Database (BMDB).'}
                </p>

                {primaryGenres.length > 0 && (
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-4">
                    <span className="mr-1 text-xs font-bold uppercase tracking-wide text-[#2C1A12]">
                      Genres:
                    </span>
                    {primaryGenres.map((g: string) => (
                      <Link
                        key={g}
                        href={`/films?genre=${encodeURIComponent(g)}`}
                        className="rounded-full border border-zinc-200 bg-[#F3F4F7] px-3 py-1 text-xs font-semibold text-zinc-700 transition hover:border-[#B45309] hover:text-[#B45309]"
                      >
                        {g}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </section>
            {/* SIMILAR MOVIES */}
            {similarMovies.length > 0 && (
              <section
                aria-labelledby="similar-movies-heading"
                className="border-t border-zinc-200 pt-10"
              >
                <div className="mb-5 flex items-center justify-between">
                  <h2
                    id="similar-movies-heading"
                    className="border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12]"
                  >
                    Similar Movies
                  </h2>
                  <Link
                    href="/films"
                    className="text-xs font-bold text-[#B45309] hover:underline"
                  >
                    Browse All &rsaquo;
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {similarMovies.map((sim: any) => (
                    <Link
                      key={sim.id}
                      href={`/films/${sim.slug || sim.id}`}
                      className="fab-card-hover group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs"
                    >
                      <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#2C1A12]">
                        {sim.poster_url ? (
                          <Image
                            src={sim.poster_url}
                            alt={sim.title}
                            fill
                            sizes="(max-width: 640px) 50vw, 25vw"
                            className="object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center p-4 text-center font-[family-name:var(--font-oswald)] text-sm font-bold uppercase text-amber-200">
                            {sim.title}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-3">
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-bold text-[#B45309]">
                            <span>{sim.release_year}</span>
                            <span className="text-zinc-400">
                              {sim.language || 'Dzongkha'}
                            </span>
                          </div>
                          <h3 className="mt-1 line-clamp-2 font-[family-name:var(--font-oswald)] text-sm font-bold uppercase text-zinc-900 group-hover:text-[#B45309]">
                            {sim.title}
                          </h3>
                        </div>

                        <span className="mt-3 inline-block rounded-lg bg-[#F3F4F7] py-1.5 text-center text-xs font-bold text-[#2C1A12] transition group-hover:bg-[#2C1A12] group-hover:text-amber-300">
                          View Details
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* RIGHT SIDEBAR (4 cols): MORE TO EXPLORE */}
          <aside
            aria-labelledby="more-to-explore-heading"
            className="space-y-6 lg:col-span-4"
          >
            <div className="lg:sticky lg:top-24">
              <h2
                id="more-to-explore-heading"
                className="mb-5 border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12]"
              >
                More to Explore
              </h2>

              <div className="space-y-3.5">
                {exploreCards.map((card) => (
                  <Link
                    key={card.title}
                    href={card.href}
                    className="fab-card-hover group block overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs"
                  >

                    <div
                      className={`bg-gradient-to-r ${card.accent} px-4 py-2.5 text-white`}
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        {card.badge}
                      </span>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-[#2C1A12] group-hover:text-[#B45309]">
                          {card.title}
                        </h3>
                        <span className="text-sm font-bold text-[#B45309] transition-transform group-hover:translate-x-1">
                          &rsaquo;
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                        {card.subtitle}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* 3. RECENTLY VIEWED (Dark Espresso Bottom Strip) */}
      <RecentlyViewedFilms
        currentFilm={{
          id: film.id,
          slug: film.slug || film.id,
          title: film.title,
          release_year: film.release_year,
          poster_url: film.poster_url || null,
        }}
      />
    </div>
  );
}
