import Link from 'next/link';
import Image from 'next/image';
import { createServerSupabase } from '@/lib/supabase/server';
import { KenBurnsHero, type HeroSlide } from '@/components/public/KenBurnsHero';
import HeroBoxOfficeSection, {
  type BoxOfficeTheatreRef,
  type BoxOfficePinnedSlotRow,
} from '@/components/HeroBoxOfficeSection';

import { ScrollReveal } from '@/components/public/ScrollReveal';
import { TrailerModalButton } from '@/components/public/TrailerModalButton';

export const revalidate = 60;

export default async function HomePage() {
  const supabase = await createServerSupabase();

  const [heroRes, newsRes, filmsRes, prosRes, theatresRes, pinnedSlotsRes] =
    await Promise.all([
      supabase
        .from('hero_showcase_cards')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true })
        .limit(4),
      supabase
        .from('news_notices')
        .select('*')
        .eq('is_published', true)
        .order('is_featured', { ascending: false })
        .order('published_at', { ascending: false })
        .limit(5),
      supabase
        .from('films')
        .select(
          'id, slug, title, release_year, genres, language, poster_url, youtube_trailer_url, is_featured'
        )
        .not('poster_url', 'is', null)
        .neq('poster_url', '')
        .order('is_featured', { ascending: false })
        .order('release_year', { ascending: false })
        .limit(6),
      supabase
        .from('film_professionals')
        .select(
          'id, slug, display_name, professional_category, profile_pic_url, is_featured'
        )
        .eq('is_published', true)
        .not('profile_pic_url', 'is', null)
        .neq('profile_pic_url', '')
        .order('is_featured', { ascending: false })
        .order('display_name', { ascending: true })
        .limit(6),
      supabase
        .from('theatres')
        .select(
          `
        id, name, region_type, dzongkhag, location_name, abroad_country, city_town, address, is_active,
        theatre_screenings (
          id, theatre_id, film_id, status, screening_dates, showtimes,
          films ( id, slug, title, poster_url, youtube_trailer_url )
        )
      `
        )
        .eq('is_active', true),
      supabase
        .from('box_office_featured_slots')
        .select(
          `
        slot_key, slot_label, theatre_id, film_id, custom_dates, custom_showtimes,
        theatres ( id, name, region_type, dzongkhag, location_name, abroad_country, city_town, address ),
        films ( id, slug, title, poster_url, youtube_trailer_url )
      `
        ),
    ]);

  const heroSlides: HeroSlide[] = (heroRes.data || []).map((item: any) => ({
    id: item.id,
    title: item.title,
    subtitle: item.subtitle || item.description,
    badge: item.badge || 'Film Association of Bhutan',
    image_url: item.image_url || '/hero-1.jpg',
    cta_label: item.cta_label || 'Explore More',
    cta_href: item.cta_href || '/films',
  }));

  const newsItems = newsRes.data || [];
  const featuredNews = newsItems[0] || null;
  const recentNews = newsItems.slice(1, 5);
  const films = filmsRes.data || [];
  const professionals = prosRes.data || [];

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Film Association of Bhutan',
    alternateName: 'འབྲུག་གློག་བརྙན་ཚོགས་པ།',
    foundingDate: '1989',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Thimphu',
      addressCountry: 'BT',
    },
    telephone: '+975-02-333779',
    email: 'filmassociationofbhutan2020@gmail.com',
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      {/* 1. Ken Burns Hero Showcase */}
      <KenBurnsHero slides={heroSlides} />
   {/* 2. At a Glance: Now Showing & Releases */}
   <ScrollReveal>
     <HeroBoxOfficeSection
       theatres={(theatresRes.data as unknown as BoxOfficeTheatreRef[]) || []}
       pinnedSlots={(pinnedSlotsRes.data as unknown as BoxOfficePinnedSlotRow[]) || []}
     />
   </ScrollReveal>

      {/* 3. News & Official Announcements */}
      <section
        aria-labelledby="news-heading"
        className="border-y border-zinc-200/80 bg-[#F3F4F7]/70 py-12"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                Circulars &amp; Updates
              </span>
              <h2
                id="news-heading"
                className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-3xl"
              >
                News &amp; Official Announcements
              </h2>
            </div>
            <Link
              href="/news"
              className="text-sm font-bold text-[#2C1A12] hover:text-[#B45309] hover:underline"
            >
              View All News &amp; Notices →
            </Link>
          </div>

          {newsItems.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
              Official announcements and circulars published in the Admin Portal will appear here automatically.
            </div>
          ) : (
            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              {/* Featured Announcement (Left 6 Cols) */}
              {featuredNews && (
                <article className="fab-card-hover flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs lg:col-span-6">
                 {featuredNews.image_url && (
                    <div className="relative h-56 w-full bg-[#2C1A12] sm:h-64">
                      <Image
                        src={featuredNews.image_url}
                        alt={featuredNews.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full bg-[#2C1A12] px-2.5 py-0.5 font-semibold text-amber-300">
                          {featuredNews.category}
                        </span>
                        <span className="text-zinc-400">
                          {featuredNews.published_at}
                        </span>
                      </div>
                      <h3 className="mt-3 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-zinc-900 sm:text-2xl">
                        <Link
                          href={`/news/${featuredNews.slug}`}
                          className="hover:text-[#B45309]"
                        >
                          {featuredNews.title}
                        </Link>
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600">
                        {featuredNews.summary || featuredNews.content}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4">
                      <Link
                        href={`/news/${featuredNews.slug}`}
                        className="text-sm font-bold text-[#B45309] hover:underline"
                      >
                        Read Full Notice →
                      </Link>
                      {featuredNews.attachment_url && (
                        <a
                          href={featuredNews.attachment_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-md bg-[#EEF6FF] px-2.5 py-1 text-xs font-semibold text-[#2C1A12] hover:bg-amber-100"
                        >
                          Download PDF ↓
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              )}

              {/* Recent News List (Right 6 Cols) */}
              <div className="flex flex-col justify-start gap-3 lg:col-span-6">
                {recentNews.map((item: any) => (
                  <article
                    key={item.id}
                    className="fab-card-hover rounded-xl border border-zinc-200 bg-white p-4 hover:border-[#B45309]/50 hover:bg-[#EEF6FF]/40"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-md bg-[#EEF6FF] px-2 py-0.5 font-bold text-[#2C1A12]">
                        {item.category}
                      </span>
                      <span className="text-zinc-400">{item.published_at}</span>
                    </div>
                    <h3 className="mt-1.5 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-zinc-900 sm:text-lg">
                      <Link href={`/news/${item.slug}`} className="hover:text-[#B45309]">
                        {item.title}
                      </Link>
                    </h3>
                    {item.summary && (
                      <p className="mt-1 line-clamp-1 text-xs text-zinc-600">
                        {item.summary}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
      {/* 4. National Order of Merit (Gold) Royal Tribute */}
      <ScrollReveal>
        <section
          aria-labelledby="merit-heading"
          className="my-12 w-full border-y border-amber-500/30 bg-[#2C1A12] py-10 text-white shadow-md sm:py-14"
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-3xl space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <span>★ Royal Recognition</span>
                </div>

                <h2
                  id="merit-heading"
                  className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-white sm:text-4xl"
                >
                  National Order of Merit <span className="text-amber-400">(Gold)</span>
                </h2>

                <p className="text-sm leading-relaxed text-amber-100/85 sm:text-base">
                  Conferred upon the{' '}
                  <strong className="text-white">
                    Film Association of Bhutan (འབྲུག་གློག་བརྙན་ཚོགས་པ།)
                  </strong>{' '}
                  by His Majesty The King in recognition of the Association’s enduring contributions to preserving Bhutanese culture, language, and national identity through cinema.
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-3">
                <Link
                  href="/about#merit-award"
                  className="rounded-lg bg-[#B45309] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#D97706]"
                >
                  Read Citation &amp; History
                </Link>
                <Link
                  href="/awards"
                  className="rounded-lg border border-amber-300/30 bg-white/5 px-5 py-2.5 text-sm font-semibold text-amber-200 transition hover:bg-white/10"
                >
                  National Film Awards
                </Link>
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>
      {/* 5. Bhutan Films Spotlight (BMDB) */}
      <ScrollReveal>
        <section
          aria-labelledby="films-heading"
          className="mx-auto max-w-[1440px] px-4 pb-12 sm:px-8 lg:px-12"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                Bhutan Movie Database (1989 – Present)
              </span>
              <h2
                id="films-heading"
                className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-3xl"
              >
                Featured Bhutanese Films
              </h2>
            </div>
            <Link
              href="/films"
              className="text-sm font-bold text-[#2C1A12] hover:text-[#B45309] hover:underline"
            >
              Explore Full BMDB Catalog →
            </Link>
          </div>

          {films.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
              Films added in <strong className="text-zinc-700">BMDB Films (1989+)</strong> inside the Admin Portal will appear here automatically.
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6 sm:gap-5">
              {films.map((film: any) => (
                <div
                  key={film.id}
                  className="fab-card-hover group flex flex-col justify-between overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs hover:border-[#B45309]/60"
                >
                  <div>
                    <Link
                      href={`/films/${film.slug}`}
                      className="relative block aspect-[2/3] w-full overflow-hidden bg-[#2C1A12]"
                    >
                      {film.poster_url ? (
                        <Image
                          src={film.poster_url}
                          alt={`${film.title} (${film.release_year}) Poster`}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 17vw"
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
                    </Link>

                    <div className="p-3">
                      <h3 className="line-clamp-1 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-zinc-900 group-hover:text-[#B45309]">
                        <Link href={`/films/${film.slug}`}>{film.title}</Link>
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-xs text-zinc-500">
                        {Array.isArray(film.genres) && film.genres.length > 0
                          ? film.genres.join(' • ')
                          : film.language || 'Dzongkha'}
                      </p>
                    </div>
                  </div>

                  {film.youtube_trailer_url && (
                    <div className="px-3 pb-3">
                      <TrailerModalButton
                        youtubeUrl={film.youtube_trailer_url}
                        title={film.title}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

        </section>
      </ScrollReveal>

      {/* 6. Film Professionals Spotlight (Hire Talent) */}
      <ScrollReveal>
        <section
          aria-labelledby="professionals-heading"
          className="border-t border-zinc-200/80 bg-[#EEF6FF]/60 py-12"
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                  Verified Industry Directory (250+ Members)
                </span>
                <h2
                  id="professionals-heading"
                  className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-3xl"
                >
                  Bhutanese Film Professionals
                </h2>
              </div>
              <Link
                href="/professionals"
                className="text-sm font-bold text-[#2C1A12] hover:text-[#B45309] hover:underline"
              >
                Browse &amp; Hire Talent →
              </Link>
            </div>

            {professionals.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
                Registered members from <strong className="text-zinc-700">Members Directory (250+)</strong> will appear here automatically.
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6 sm:gap-4">
                {professionals.map((pro: any, idx: number) => (
                  <div
                    key={pro.id}
                    className={`fab-card-hover flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 text-center shadow-xs hover:border-[#B45309]/50 ${
                      idx >= 4 ? 'hidden sm:flex' : 'flex'
                    }`}
                  >
                    <div>
                      <div className="relative mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-amber-600/30 bg-[#F3F4F7]">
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
                      </div>

                      <h3 className="mt-3 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-zinc-900">
                        {pro.display_name}
                      </h3>
                      <p className="mt-0.5 text-xs font-semibold text-[#B45309]">
                        {pro.professional_category || 'Film Professional'}
                      </p>
                    </div>

                    <Link
                      href={`/professionals/${pro.slug || pro.id}`}
                      className="mt-4 block w-full rounded-lg bg-[#F3F4F7] py-2 text-xs font-bold text-[#2C1A12] transition hover:bg-[#2C1A12] hover:text-white"
                    >
                      View Profile &amp; Hire
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
