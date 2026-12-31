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
    `${pro.display_name} — Verified ${pro.professional_category || 'Film Professional'} registered with the Film Association of Bhutan (FAB).`;

  return {
    title: `${pro.display_name} — ${pro.professional_category || 'Bhutanese Film Professional'}`,
    description,
    openGraph: {
      title: `${pro.display_name} | Film Association of Bhutan`,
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
        language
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
            arr.findIndex((v) => String(v).toLowerCase() === String(val).toLowerCase()) === idx
        );
      const roleLabel = roleParts.join(' • ');

      if (!acc[film.id]) {
        acc[film.id] = {
          id: film.id,
          films: film,
          roles: roleLabel ? [roleLabel] : [],
        };
      } else if (roleLabel && !acc[film.id].roles.includes(roleLabel)) {
        acc[film.id].roles.push(roleLabel);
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
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 sm:py-12 lg:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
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
        <Link href="/professionals" className="hover:text-[#2C1A12]">
          Bhutanese Film Professionals
        </Link>
        <span>/</span>
        <span className="text-[#B45309]">{pro.display_name}</span>
      </nav>

      {/* Main Profile Card */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-10">
        <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-start sm:text-left">
          {/* Portrait */}
          <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-full border-4 border-amber-600/30 bg-[#F3F4F7] shadow-sm sm:h-40 sm:w-40">
            {pro.profile_pic_url ? (
              <Image
                src={pro.profile_pic_url}
                alt={pro.display_name}
                fill
                priority
                sizes="160px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center font-[family-name:var(--font-oswald)] text-4xl font-bold text-[#2C1A12]">
                {pro.display_name?.charAt(0) || 'F'}
              </div>
            )}
          </div>

          {/* Bio & Credentials */}
          <div className="flex-1 space-y-4">
            <div>
              <span className="inline-block rounded-full bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#B45309] ring-1 ring-amber-200">
                ✓ Verified FAB Member
              </span>
              <h1 className="mt-2 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
                {pro.display_name}
              </h1>
              <p className="mt-1 text-base font-bold text-[#B45309] sm:text-lg">
                {pro.professional_category || 'Film Professional'}
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-3 text-xs text-zinc-600 sm:justify-start">
              {pro.professional_experience && (
                <span className="rounded-lg bg-[#F3F4F7] px-3 py-1.5 font-semibold text-zinc-800">
                  Experience:{' '}
                  {/year/i.test(String(pro.professional_experience))
                    ? pro.professional_experience
                    : `${pro.professional_experience} Years`}
                </span>
              )}

              {pro.education_level && (
                <span className="rounded-lg bg-[#F3F4F7] px-3 py-1.5 font-semibold text-zinc-800">
                  Education: {pro.education_level}
                </span>
              )}
            </div>

            <p className="max-w-3xl whitespace-pre-line text-sm leading-relaxed text-zinc-700 sm:text-base">
              {pro.bio_summary ||
                `${pro.display_name} is a registered ${pro.professional_category || 'film professional'} with the Film Association of Bhutan (FAB), available for feature films, documentaries, commercials, and creative productions.`}
            </p>

            {/* Hire / Contact & Social Actions */}
            <div className="flex flex-wrap items-center justify-center gap-3 border-t border-zinc-100 pt-4 sm:justify-start">
              {pro.public_email ? (
                <a
                  href={`mailto:${pro.public_email}?subject=Production%20Inquiry%20via%20Film%20Association%20of%20Bhutan`}
                  className="rounded-lg bg-[#B45309] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#D97706]"
                >
                  ✉ Contact / Hire Directly
                </a>
              ) : (
                <Link
                  href="/contact"
                  className="rounded-lg bg-[#B45309] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#D97706]"
                >
                  Inquire via FAB Secretariat
                </Link>
              )}

              {socials.facebook && (
                <a
                  href={socials.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-bold text-zinc-700 hover:border-amber-600 hover:text-amber-800"
                >
                  Facebook ↗
                </a>
              )}
              {socials.youtube && (
                <a
                  href={socials.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-bold text-zinc-700 hover:border-amber-600 hover:text-amber-800"
                >
                  YouTube ↗
                </a>
              )}
              {socials.tiktok && (
                <a
                  href={socials.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-bold text-zinc-700 hover:border-amber-600 hover:text-amber-800"
                >
                  TikTok ↗
                </a>
              )}

              <Link
                href="/professionals"
                className="rounded-lg border border-zinc-300 bg-[#F9FBFC] px-4 py-2.5 text-xs font-bold text-[#2C1A12] transition hover:bg-[#F3F4F7]"
              >
                ← Back to Directory
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Filmography Credits Section */}
      <section aria-labelledby="filmography-heading" className="mt-10">
        <h2
          id="filmography-heading"
          className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12]"
        >
          BMDB Filmography ({filmography.length})
        </h2>

        {filmography.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
            Filmography credits for <strong>{pro.display_name}</strong> are currently being indexed in the Bhutan Movie Database (BMDB).
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-6">
            {filmography.map((item: any) => {
              const film = item.films;
              if (!film) return null;
              return (
                <Link
                  key={item.id}
                  href={`/films/${film.slug || film.id}`}
                  className="fab-card-hover group overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs hover:border-[#B45309]/60"
                >
                  <div className="relative aspect-[2/3] w-full bg-[#2C1A12]">
                    {film.poster_url ? (
                      <Image
                        src={film.poster_url}
                        alt={`${film.title} (${film.release_year}) Poster`}
                        fill
                        sizes="(max-width: 640px) 50vw, 20vw"
                        className="object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center p-4 text-center font-[family-name:var(--font-oswald)] text-sm uppercase text-amber-200/70">
                        {film.title}
                      </div>
                    )}
                    <span className="absolute right-2 top-2 rounded-md bg-[#2C1A12]/90 px-2 py-0.5 text-xs font-bold text-amber-300">
                      {film.release_year}
                    </span>
                  </div>

                  <div className="p-3.5">
                    <h3 className="line-clamp-1 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-zinc-900 group-hover:text-[#B45309]">
                      {film.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs font-semibold text-[#B45309]">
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
