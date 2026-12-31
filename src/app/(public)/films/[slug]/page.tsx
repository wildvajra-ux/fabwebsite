import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { createServerSupabase } from '@/lib/supabase/server';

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
    .select('*')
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
        : `${credit.credit_role} (as ${rawChar})`;

      if (!acc[pro.id]) {
        acc[pro.id] = {
          id: pro.id,
          professional: pro,
          roles: roleText ? [roleText] : [],
        };
      } else if (roleText && !acc[pro.id].roles.includes(roleText)) {
        acc[pro.id].roles.push(roleText);
      }

      return acc;
    },
    {}
  );

  const credits = Object.values(groupedCreditsMap);
  const movieJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    name: film.title,
    dateCreated: String(film.release_year),
    inLanguage: film.language || 'Dzongkha',
    genre: Array.isArray(film.genres) ? film.genres : undefined,
    description: film.synopsis || undefined,
    image: film.poster_url || '/logo.png',
    countryOfOrigin: {
      '@type': 'Country',
      name: 'Bhutan',
    },
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 sm:py-12 lg:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(movieJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-zinc-500"
      >
        <Link href="/" className="hover:text-[#2C1A12]">
          Home
        </Link>
        <span>/</span>
        <Link href="/films" className="hover:text-[#2C1A12]">
          Bhutan Films (BMDB)
        </Link>
        <span>/</span>
        <span className="text-[#B45309]">{film.title}</span>
      </nav>

      {/* Main Film Overview Card */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs">
        <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-12">
          {/* Poster Column */}
          <div className="lg:col-span-4 xl:col-span-3">
            <div className="relative mx-auto aspect-[2/3] max-w-xs overflow-hidden rounded-xl border border-zinc-200 bg-[#2C1A12] shadow-md lg:max-w-none">
              {film.poster_url ? (
                <Image
                  src={film.poster_url}
                  alt={`${film.title} (${film.release_year}) Poster`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 320px, 25vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                  <span className="font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-amber-200">
                    {film.title}
                  </span>
                  <span className="mt-2 text-xs text-amber-100/60">
                    {film.release_year} • BMDB Archive
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Details & Synopsis Column */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-8 xl:col-span-9">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="rounded-full bg-[#2C1A12] px-3 py-1 font-bold text-amber-300">
                  {film.release_year}
                </span>
                <span className="rounded-full bg-[#EEF6FF] px-3 py-1 font-bold text-[#2C1A12]">
                  {film.language || 'Dzongkha'}
                </span>
                {film.release_status && (
                  <span className="rounded-full bg-[#F3F4F7] px-3 py-1 font-semibold capitalize text-zinc-700">
                    {film.release_status.replace('_', ' ')}
                  </span>
                )}
              </div>

              <h1 className="font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase leading-tight text-[#2C1A12] sm:text-5xl">
                {film.title}
              </h1>

              {Array.isArray(film.genres) && film.genres.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {film.genres.map((g: string) => (
                    <Link
                      key={g}
                      href={`/films?genre=${encodeURIComponent(g)}`}
                      className="rounded-md border border-zinc-200 bg-[#F9FBFC] px-3 py-1 text-xs font-semibold text-zinc-700 hover:border-[#B45309] hover:text-[#B45309]"
                    >
                      {g}
                    </Link>
                  ))}
                </div>
              )}

              <div className="pt-2">
                <h2 className="font-[family-name:var(--font-oswald)] text-lg font-bold uppercase tracking-wide text-[#2C1A12]">
                  Synopsis
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-700 sm:text-base">
                  {film.synopsis ||
                    'Official synopsis for this Bhutanese film is being updated in the Bhutan Movie Database (BMDB).'}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-5">
              {film.youtube_trailer_url && (
                <a
                  href={film.youtube_trailer_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-[#B45309] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#D97706]"
                >
                  ▶ Watch Official Trailer
                </a>
              )}
              <Link
                href="/films"
                className="rounded-lg border border-zinc-300 bg-[#F9FBFC] px-5 py-2.5 text-sm font-bold text-[#2C1A12] transition hover:bg-[#F3F4F7]"
              >
                ← Back to Film Catalog
              </Link>
            </div>
          </div>
        </div>
      </div>

            {/* Cast & Crew Credits Section */}
      <section aria-labelledby="credits-heading" className="mt-10">
        <h2
          id="credits-heading"
          className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12]"
        >
          Cast &amp; Crew Credits
        </h2>

        {credits.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
            Cast and crew credits for <strong>{film.title}</strong> are being verified by the FAB Secretariat.
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {credits.map((item: any) => {
              const pro = item.professional;
              if (!pro) return null;
              return (
                <Link
                  key={item.id}
                  href={`/professionals/${pro.slug || pro.id}`}
                  className="fab-card-hover flex items-center gap-3.5 rounded-xl border border-zinc-200 bg-white p-4 shadow-xs hover:border-[#B45309]/60"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-amber-600/30 bg-[#F3F4F7]">
                    {pro.profile_pic_url ? (
                      <Image
                        src={pro.profile_pic_url}
                        alt={pro.display_name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-[family-name:var(--font-oswald)] text-base font-bold text-[#2C1A12]">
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
        )}
      </section>
    </div>
  );
}
