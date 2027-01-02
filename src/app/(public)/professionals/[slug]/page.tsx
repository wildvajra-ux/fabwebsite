import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { createServerSupabase } from '@/lib/supabase/server';
import { HireTalentModal } from '@/components/public/HireTalentModal';
import { RecentlyViewedPros } from '@/components/public/RecentlyViewedPros';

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
  const { data: pro } = await supabase
    .from('film_professionals')
    .select('display_name, professional_category, bio_summary, profile_pic_url')
    .eq(isUuid ? 'id' : 'slug', slug)
    .eq('is_published', true)
    .single();

  if (!pro) {
    return { title: 'Professional Not Found' };
  }

  const description =
    pro.bio_summary?.slice(0, 160) ||
    pro.display_name +
      ' — Verified ' +
      (pro.professional_category || 'Film Professional') +
      ' registered with the Film Association of Bhutan (FAB).';

  return {
    title:
      pro.display_name +
      ' — ' +
      (pro.professional_category || 'Bhutanese Film Professional'),
    description,
    openGraph: {
      title: pro.display_name + ' | Film Association of Bhutan',
      description,
      images: pro.profile_pic_url ? [pro.profile_pic_url] : ['/logo.png'],
    },
  };
}

export default async function ProfessionalDetailPage({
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

  const { data: pro } = await supabase
    .from('film_professionals')
    .select('*')
    .eq(isUuid ? 'id' : 'slug', slug)
    .eq('is_published', true)
    .single();

  if (!pro) {
    notFound();
  }

  const { data: filmographyData } = await supabase
    .from('film_credits')
    .select(
      `
      id,
      credit_role,
      character_name,
      films (
        id,
        slug,
        title,
        release_year,
        poster_url,
        language,
        genres
      )
    `
    )
    .eq('professional_id', pro.id);

  const groupedMap = (filmographyData || []).reduce(
    (acc: Record<string, any>, item: any) => {
      const film = item.films;
      if (!film?.id) return acc;

      const roleParts = [item.credit_role, item.character_name]
        .filter(Boolean)
        .filter(
          (val, idx, arr) =>
            arr.findIndex(
              (v) => String(v).toLowerCase() === String(val).toLowerCase()
            ) === idx
        );
      const roleLabel = roleParts.join(' • ');

      if (!acc[film.id]) {
        acc[film.id] = {
          id: film.id,
          films: film,
          roles: roleLabel ? [roleLabel] : [],
          rawRoles: item.credit_role ? [item.credit_role] : [],
        };
      } else {
        if (roleLabel && !acc[film.id].roles.includes(roleLabel)) {
          acc[film.id].roles.push(roleLabel);
        }
        if (
          item.credit_role &&
          !acc[film.id].rawRoles.includes(item.credit_role)
        ) {
          acc[film.id].rawRoles.push(item.credit_role);
        }
      }

      return acc;
    },
    {}
  );

  const filmography = Object.values(groupedMap).sort((a: any, b: any) => {
    const yearA = a.films?.release_year || 0;
    const yearB = b.films?.release_year || 0;
    return yearB - yearA;
  });

  const knownForFilms = filmography.slice(0, 4);
  const distinctRoles = Array.from(
    new Set(filmography.flatMap((f: any) => f.rawRoles || []))
  );

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: pro.display_name,
    jobTitle: pro.professional_category || 'Film Professional',
    description: pro.bio_summary || undefined,
    image: pro.profile_pic_url || '/logo.png',
    affiliation: {
      '@type': 'Organization',
      name: 'Film Association of Bhutan',
    },
  };

  const socials = (pro.social_links as Record<string, string>) || {};
  return (
    <div className="bg-[#F9FBFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      {/* 1. DARK ESPRESSO IMDb-STYLE ARTIST HERO */}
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
            <Link href="/professionals" className="hover:text-amber-300">
              Bhutanese Film Professionals
            </Link>
            <span>/</span>
            <span className="text-amber-300">{pro.display_name}</span>
          </nav>

          {/* Title & Primary Craft Bar */}
          <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-amber-500/20 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-300 ring-1 ring-amber-400/30">
                  ✓ Verified FAB Member
                </span>
                {distinctRoles.length > 0 && (
                  <span className="text-xs font-semibold text-amber-100/75">
                    {distinctRoles.join(' • ')}
                  </span>
                )}
              </div>

              <h1 className="font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-white sm:text-5xl">
                {pro.display_name}
              </h1>

              <p className="mt-1 text-sm font-bold text-amber-300 sm:text-base">
                {pro.professional_category || 'Bhutanese Film Professional'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <HireTalentModal
                professionalId={pro.id}
                professionalName={pro.display_name}
              />
              <Link
                href="/professionals"
                className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/15 sm:text-sm"
              >
                All Professionals
              </Link>
            </div>
          </div>

          {/* Balanced Compact Portrait + Bio & Credentials Strip */}
          <div className="flex flex-col gap-6 border-t border-white/10 pt-6 md:flex-row md:items-start lg:gap-8">
            {/* Fixed-Width Portrait */}
            <div className="mx-auto w-40 shrink-0 sm:w-48 md:mx-0">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border-2 border-amber-500/30 bg-[#1F120C] shadow-lg">
                {pro.profile_pic_url ? (
                  <Image
                    src={pro.profile_pic_url}
                    alt={pro.display_name}
                    fill
                    priority
                    sizes="192px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-[family-name:var(--font-oswald)] text-5xl font-bold text-amber-300">
                    {pro.display_name?.charAt(0) || 'F'}
                  </div>
                )}
              </div>
            </div>

            {/* Bio, Experience Pills & Socials */}
            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap gap-2 text-xs">
                {pro.professional_experience && (
                  <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-semibold text-amber-100">
                    Experience:{' '}
                    {/year/i.test(String(pro.professional_experience))
                      ? pro.professional_experience
                      : pro.professional_experience + ' Years'}
                  </span>
                )}

                {pro.education_level && (
                  <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-semibold text-amber-100">
                    Education: {pro.education_level}
                  </span>
                )}

                <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-semibold text-amber-100">
                  BMDB Credits: {filmography.length}
                </span>
              </div>

              <p className="max-w-3xl whitespace-pre-line text-sm leading-relaxed text-amber-50/90 sm:text-base">
                {pro.bio_summary ||
                  pro.display_name +
                    ' is a registered ' +
                    (pro.professional_category || 'film professional') +
                    ' with the Film Association of Bhutan (FAB), available for feature films, documentaries, commercials, and creative productions.'}
              </p>

              {(socials.facebook || socials.youtube || socials.tiktok) && (
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {socials.facebook && (
                    <a
                      href={socials.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-amber-200 transition hover:border-amber-400 hover:bg-white/15"
                    >
                      Facebook &nearr;
                    </a>
                  )}
                  {socials.youtube && (
                    <a
                      href={socials.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-amber-200 transition hover:border-amber-400 hover:bg-white/15"
                    >
                      YouTube &nearr;
                    </a>
                  )}
                  {socials.tiktok && (
                    <a
                      href={socials.tiktok}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-amber-200 transition hover:border-amber-400 hover:bg-white/15"
                    >
                      TikTok &nearr;
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      {/* 2. MAIN 2-COLUMN ASYMMETRIC BODY */}
      <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* LEFT MAIN COLUMN (8 cols) */}
          <div className="space-y-12 lg:col-span-8">
            {/* KNOWN FOR (Top 4 Highlighted Films) */}
            {knownForFilms.length > 0 && (
              <section aria-labelledby="known-for-heading">
                <div className="mb-5 flex items-center justify-between">
                  <h2
                    id="known-for-heading"
                    className="border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12]"
                  >
                    Known For
                  </h2>
                  <span className="text-xs font-semibold text-zinc-500">
                    Top {knownForFilms.length}{' '}
                    {knownForFilms.length === 1 ? 'title' : 'titles'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {knownForFilms.map((item: any) => {
                    const film = item.films;
                    if (!film) return null;
                    return (
                      <Link
                        key={item.id}
                        href={'/films/' + (film.slug || film.id)}
                        className="fab-card-hover group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs hover:border-[#B45309]/60"
                      >
                        <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#2C1A12]">
                          {film.poster_url ? (
                            <Image
                              src={film.poster_url}
                              alt={film.title}
                              fill
                              sizes="(max-width: 640px) 50vw, 25vw"
                              className="object-cover transition duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center p-3 text-center font-[family-name:var(--font-oswald)] text-xs font-bold uppercase text-amber-200/80">
                              {film.title}
                            </div>
                          )}
                          <span className="absolute right-1.5 top-1.5 rounded bg-[#2C1A12]/90 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                            {film.release_year}
                          </span>
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-3">
                          <h3 className="line-clamp-1 font-[family-name:var(--font-oswald)] text-sm font-bold uppercase text-zinc-900 group-hover:text-[#B45309]">
                            {film.title}
                          </h3>
                          <p className="mt-1 line-clamp-1 text-[11px] font-semibold text-[#B45309]">
                            {item.roles.join(', ')}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* PHOTOS & STILLS GALLERY (IMDb Style) */}
            {Array.isArray(pro.gallery_urls) && pro.gallery_urls.length > 0 && (
              <section
                aria-labelledby="pro-photos-heading"
                className={
                  knownForFilms.length > 0
                    ? 'border-t border-zinc-200 pt-10'
                    : ''
                }
              >
                <div className="mb-5 flex items-center justify-between">
                  <h2
                    id="pro-photos-heading"
                    className="border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12]"
                  >
                    Photos &amp; Stills ({pro.gallery_urls.length})
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4">
                  {pro.gallery_urls.map((photoUrl: string, idx: number) => (
                    <a
                      key={photoUrl + idx}
                      href={photoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="fab-card-hover group relative aspect-square overflow-hidden rounded-xl border border-zinc-200 bg-[#2C1A12] shadow-2xs hover:border-[#B45309]"
                    >
                      <Image
                        src={photoUrl}
                        alt={`${pro.display_name} — Photo ${idx + 1}`}
                        fill
                        sizes="(max-width: 640px) 50vw, 25vw"
                        className="object-cover transition duration-300 group-hover:scale-105"
                      />
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* COMPLETE BMDB CREDITS TIMELINE */}
            <section
              aria-labelledby="credits-heading"
              className={
                knownForFilms.length > 0 ||
                (Array.isArray(pro.gallery_urls) && pro.gallery_urls.length > 0)
                  ? 'border-t border-zinc-200 pt-10'
                  : ''
              }
            >
              <div className="mb-5 flex items-center justify-between">
                <h2
                  id="credits-heading"
                  className="border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12]"
                >
                  BMDB Credits ({filmography.length})
                </h2>
              </div>

              {filmography.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
                  Filmography credits for <strong>{pro.display_name}</strong>{' '}
                  are currently being indexed in the Bhutan Movie Database
                  (BMDB).
                </div>
              ) : (
                <div className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xs">
                  {filmography.map((item: any) => {
                    const film = item.films;
                    if (!film) return null;
                    return (
                      <Link
                        key={item.id}
                        href={'/films/' + (film.slug || film.id)}
                        className="group flex items-center gap-4 p-4 transition hover:bg-[#F9FBFC]"
                      >
                        <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-[#2C1A12]">
                          {film.poster_url ? (
                            <Image
                              src={film.poster_url}
                              alt={film.title}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center p-1 text-center font-[family-name:var(--font-oswald)] text-[9px] font-bold uppercase text-amber-200">
                              {film.title}
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-zinc-900 group-hover:text-[#B45309] sm:text-lg">
                            {film.title}
                          </h3>
                          <p className="mt-0.5 text-xs font-semibold text-[#B45309]">
                            {item.roles.join(' • ')}
                          </p>
                          <p className="mt-0.5 text-[11px] text-zinc-500">
                            {film.language || 'Dzongkha'}
                            {Array.isArray(film.genres) &&
                            film.genres.length > 0
                              ? ' • ' + film.genres.join(', ')
                              : ''}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          <span className="rounded-md bg-[#F3F4F7] px-2.5 py-1 text-xs font-bold text-[#2C1A12]">
                            {film.release_year}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
          {/* RIGHT SIDEBAR (4 cols): PERSONAL DETAILS & MORE TO EXPLORE */}
          <aside
            aria-labelledby="personal-details-heading"
            className="space-y-8 lg:col-span-4"
          >
            <div className="space-y-8 lg:sticky lg:top-24">
              {/* Personal Details Card */}
              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs">
                <h2
                  id="personal-details-heading"
                  className="mb-4 border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase tracking-tight text-[#2C1A12]"
                >
                  Personal Details
                </h2>

                <dl className="divide-y divide-zinc-100 text-xs sm:text-sm">
                  <div className="py-2.5">
                    <dt className="font-bold text-[#2C1A12]">Primary Craft</dt>
                    <dd className="mt-0.5 text-zinc-600">
                      {pro.professional_category || 'Film Professional'}
                    </dd>
                  </div>

                  {pro.professional_experience && (
                    <div className="py-2.5">
                      <dt className="font-bold text-[#2C1A12]">Experience</dt>
                      <dd className="mt-0.5 text-zinc-600">
                        {/year/i.test(String(pro.professional_experience))
                          ? pro.professional_experience
                          : pro.professional_experience + ' Years'}
                      </dd>
                    </div>
                  )}

                  {pro.education_level && (
                    <div className="py-2.5">
                      <dt className="font-bold text-[#2C1A12]">Education</dt>
                      <dd className="mt-0.5 text-zinc-600">
                        {pro.education_level}
                      </dd>
                    </div>
                  )}

                  <div className="py-2.5">
                    <dt className="font-bold text-[#2C1A12]">Affiliation</dt>
                    <dd className="mt-0.5 text-zinc-600">
                      Film Association of Bhutan (FAB)
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 border-t border-zinc-100 pt-4">
                  <HireTalentModal
                    professionalId={pro.id}
                    professionalName={pro.display_name}
                  />
                </div>
              </div>

              {/* More to Explore */}
              <div>
                <h2 className="mb-4 border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase tracking-tight text-[#2C1A12]">
                  More to Explore
                </h2>

                <div className="space-y-3">
                  <Link
                    href="/professionals"
                    className="fab-card-hover group block rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs hover:border-[#B45309]/60"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                      Casting Directory
                    </p>
                    <h3 className="mt-0.5 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-[#2C1A12] group-hover:text-[#B45309]">
                      Browse All Film Professionals &rsaquo;
                    </h3>
                  </Link>

                  <Link
                    href="/films"
                    className="fab-card-hover group block rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs hover:border-[#B45309]/60"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                      BMDB Archive
                    </p>
                    <h3 className="mt-0.5 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-[#2C1A12] group-hover:text-[#B45309]">
                      Explore Bhutanese Films &rsaquo;
                    </h3>
                  </Link>

                  <Link
                    href="/awards"
                    className="fab-card-hover group block rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs hover:border-[#B45309]/60"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                      Honours &amp; Recognition
                    </p>
                    <h3 className="mt-0.5 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-[#2C1A12] group-hover:text-[#B45309]">
                      National Film Awards &rsaquo;
                    </h3>
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* 3. RECENTLY VIEWED TALENT (Dark Espresso Bottom Strip) */}
      <RecentlyViewedPros
        currentPro={{
          id: pro.id,
          slug: pro.slug || pro.id,
          display_name: pro.display_name,
          professional_category: pro.professional_category || null,
          profile_pic_url: pro.profile_pic_url || null,
        }}
      />
    </div>
  );
}
