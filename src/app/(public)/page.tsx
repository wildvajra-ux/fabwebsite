import Link from 'next/link';
import Image from 'next/image';
import { createServerSupabase } from '@/lib/supabase/server';
import {
  ImdbSplitHero,
  type SplitHeroSlide,
} from '@/components/public/ImdbSplitHero';
import HeroBoxOfficeSection, {
  type BoxOfficeTheatreRef,
  type BoxOfficePinnedSlotRow,
} from '@/components/HeroBoxOfficeSection';
import { ScrollReveal } from '@/components/public/ScrollReveal';
import { TrailerModalButton } from '@/components/public/TrailerModalButton';

export const revalidate = 60;

export default async function HomePage() {
  const supabase = await createServerSupabase();

  const [
    heroRes,
    newsRes,
    filmsRes,
    prosRes,
    theatresRes,
    pinnedSlotsRes,
    filmsCountRes,
    prosCountRes,
  ] = await Promise.all([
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
    supabase.from('films').select('id', { count: 'exact', head: true }),
    supabase
      .from('film_professionals')
      .select('id', { count: 'exact', head: true })
      .eq('is_published', true),
  ]);

  const heroSlides: SplitHeroSlide[] = (heroRes.data || []).map((item: any) => {
    const cleanTitle =
      item.title && item.title.trim() !== '...'
        ? item.title.trim()
        : 'PRESERVING BHUTANESE CINEMATIC HERITAGE';
    return {
      id: item.id,
      title: cleanTitle,
      subtitle: item.subtitle || item.description || '',
      badge: item.badge || 'Film Association of Bhutan',
      image_url: item.image_url || '/hero-1.jpg',
      cta_label: item.cta_label || 'Explore More',
      cta_href: item.cta_href || '/films',
    };
  });

  const newsItems = newsRes.data || [];
  const featuredNews = newsItems[0] || null;
  const recentNews = newsItems.slice(1, 5);
  const films = filmsRes.data || [];
  const professionals = prosRes.data || [];
  const totalFilmsCount = filmsCountRes.count || 0;
  const totalProsCount = prosCountRes.count || 250;

  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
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
      },
      {
        '@type': 'WebSite',
        name: 'Bhutan Movie Database (BMDB) — Film Association of Bhutan',
        potentialAction: {
          '@type': 'SearchAction',
          target: '/films?q={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
  return (
    <div className="bg-[#F9FBFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />

      {/* 1. IMDb-Style Asymmetric Split Hero + Floating Search Bar */}
      <ImdbSplitHero slides={heroSlides} />

      {/* 2. Live Cinema Ecosystem Impact Strip */}
      <section
        aria-label="Bhutanese Cinema Ecosystem Highlights"
        className="border-b border-zinc-200/80 bg-white py-5"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="border-l-4 border-[#B45309] pl-3">
              <p className="font-[family-name:var(--font-oswald)] text-2xl font-bold text-[#2C1A12] sm:text-3xl">
                1989 – {new Date().getFullYear()}
              </p>
              <p className="text-xs font-semibold text-zinc-500">
                {new Date().getFullYear() - 1989} Years of Bhutanese Cinema
              </p>
            </div>

            <div className="border-l-4 border-[#B45309] pl-3">
              <p className="font-[family-name:var(--font-oswald)] text-2xl font-bold text-[#2C1A12] sm:text-3xl">
                {totalFilmsCount > 0 ? totalFilmsCount + '+' : '150+'}
              </p>
              <p className="text-xs font-semibold text-zinc-500">
                Certified BMDB Films
              </p>
            </div>

            <div className="border-l-4 border-[#B45309] pl-3">
              <p className="font-[family-name:var(--font-oswald)] text-2xl font-bold text-[#2C1A12] sm:text-3xl">
                {Math.max(250, totalProsCount)}+
              </p>
              <p className="text-xs font-semibold text-zinc-500">
                Registered FAB Members
              </p>
            </div>

            <div className="border-l-4 border-[#B45309] pl-3">
              <p className="font-[family-name:var(--font-oswald)] text-2xl font-bold text-[#2C1A12] sm:text-3xl">
                {(theatresRes.data || []).length} Active Halls
              </p>
              <p className="text-xs font-semibold text-zinc-500">
                Across Bhutan &amp; Diaspora
              </p>
            </div>
          </div>
        </div>
      </section>


      {/* 3. At a Glance: Now Showing & Upcoming Releases (With Instant Trailer Modal) */}
      <ScrollReveal>
        <HeroBoxOfficeSection
          theatres={
            (theatresRes.data as unknown as BoxOfficeTheatreRef[]) || []
          }
          pinnedSlots={
            (pinnedSlotsRes.data as unknown as BoxOfficePinnedSlotRow[]) || []
          }
        />
      </ScrollReveal>
      {/* 4. Editorial Bento: News, Circulars & National Order of Merit (Gold) */}
      <section
        aria-labelledby="news-heading"
        className="border-y border-zinc-200/80 bg-[#F3F4F7]/70 py-12"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                Circulars, Updates &amp; Royal Recognition
              </span>
              <h2
                id="news-heading"
                className="mt-1 border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-3xl"
              >
                News, Announcements &amp; Honours
              </h2>
            </div>
            <Link
              href="/news"
              className="text-sm font-bold text-[#2C1A12] hover:text-[#B45309] hover:underline"
            >
              View All News &amp; Notices &rarr;
            </Link>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Left 5 Cols: Featured Notice */}
            {featuredNews ? (
              <article className="fab-card-hover flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs lg:col-span-5">
                {featuredNews.image_url && (
                  <div className="relative h-52 w-full bg-[#2C1A12] sm:h-60">
                    <Image
                      src={featuredNews.image_url}
                      alt={featuredNews.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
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
                        href={'/news/' + featuredNews.slug}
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
                      href={'/news/' + featuredNews.slug}
                      className="text-sm font-bold text-[#B45309] hover:underline"
                    >
                      Read Full Notice &rarr;
                    </Link>
                    {featuredNews.attachment_url && (
                      <a
                        href={featuredNews.attachment_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md bg-[#EEF6FF] px-2.5 py-1 text-xs font-semibold text-[#2C1A12] hover:bg-amber-100"
                      >
                        Download PDF &darr;
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ) : (
              <div className="flex items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 lg:col-span-5">
                Official announcements published in Admin will appear here.
              </div>
            )}

            {/* Center 4 Cols: Recent Circulars Feed */}
            <div className="flex flex-col justify-start gap-3.5 lg:col-span-4">

              {recentNews.length > 0 ? (
                recentNews.map((item: any) => (
                  <article
                    key={item.id}
                    className="fab-card-hover rounded-xl border border-zinc-200 bg-white p-4 hover:border-[#B45309]/50"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-md bg-[#EEF6FF] px-2 py-0.5 font-bold text-[#2C1A12]">
                        {item.category}
                      </span>
                      <span className="text-zinc-400">{item.published_at}</span>
                    </div>
                    <h3 className="mt-1.5 line-clamp-2 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-zinc-900">
                      <Link
                        href={'/news/' + item.slug}
                        className="hover:text-[#B45309]"
                      >
                        {item.title}
                      </Link>
                    </h3>
                  </article>
                ))
              ) : (
                <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white p-6 text-center text-xs text-zinc-500">
                  More circulars and notices coming soon.
                </div>
              )}
            </div>

            {/* Right 3 Cols: National Order of Merit (Gold) Prestige Card */}
            <aside
              aria-labelledby="merit-heading"
              className="flex flex-col justify-between rounded-2xl border border-amber-400/40 bg-gradient-to-b from-[#2C1A12] via-[#24140D] to-[#1A0F0A] p-6 text-white shadow-md lg:col-span-3"
            >
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  &#9733; Royal Recognition
                </span>

                <h3
                  id="merit-heading"
                  className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase leading-tight text-white"
                >
                  National Order of Merit{' '}
                  <span className="text-amber-400">(Gold)</span>
                </h3>

                <p className="text-xs leading-relaxed text-amber-100/85 sm:text-sm">
                  Conferred upon the{' '}
                  <strong className="text-white">
                    Film Association of Bhutan (འབྲུག་གློག་བརྙན་ཚོགས་པ།)
                  </strong>{' '}
                  by His Majesty The King for enduring service to Bhutanese
                  cinema, language, and cultural identity.
                </p>
              </div>

              <div className="mt-6 space-y-2 border-t border-white/10 pt-4">
                <Link
                  href="/about#merit-award"
                  className="block w-full rounded-lg bg-[#D97706] py-2.5 text-center text-xs font-bold uppercase tracking-wide text-white transition hover:bg-[#B45309]"
                >
                  Read Royal Citation &rarr;
                </Link>
                <Link
                  href="/awards"
                  className="block w-full rounded-lg border border-white/15 bg-white/5 py-2 text-center text-xs font-semibold text-amber-200 transition hover:bg-white/10"
                >
                  National Film Awards
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
           {/* 5. Dark-Mode Cinema Vault: Featured Bhutanese Films */}
      <ScrollReveal>
        <section
          aria-labelledby="films-heading"
          className="bg-[#1A0F0A] py-14 text-white"
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Bhutan Movie Database (1989 – Present)
                </span>
                <h2
                  id="films-heading"
                  className="mt-1 border-l-4 border-[#D97706] pl-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-white sm:text-3xl"
                >
                  Featured Bhutanese Films
                </h2>
              </div>
              <Link
                href="/films"
                className="text-sm font-bold text-amber-300 hover:text-amber-200 hover:underline"
              >
                Explore Full BMDB Catalog &rarr;
              </Link>
            </div>

            {films.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-white/20 bg-white/5 p-8 text-center text-sm text-amber-100/70">
                Films added in BMDB Films inside the Admin Portal will appear
                here automatically.
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-5 lg:grid-cols-6">
                {films.map((film: any) => (
                  <div
                    key={film.id}
                    className="group overflow-hidden rounded-xl border border-white/10 bg-[#2C1A12] shadow-md transition hover:-translate-y-1 hover:border-amber-400/60"
                  >
                    <div className="relative aspect-[2/3] w-full overflow-hidden bg-black">
                      <Link
                        href={'/films/' + film.slug}
                        className="block h-full w-full"
                      >
                        {film.poster_url ? (
                          <Image
                            src={film.poster_url}
                            alt={film.title + ' Poster'}
                            fill
                            sizes="(max-width: 640px) 33vw, 17vw"
                            className="object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center p-2 text-center font-[family-name:var(--font-oswald)] text-xs uppercase text-amber-200/70 sm:p-4 sm:text-sm">
                            {film.title}
                          </div>
                        )}
                      </Link>

                      <span className="pointer-events-none absolute right-1.5 top-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 backdrop-blur-xs sm:right-2 sm:top-2 sm:rounded-md sm:px-2 sm:text-xs">
                        {film.release_year}
                      </span>

                      {film.youtube_trailer_url && (
                        <div className="absolute bottom-1.5 left-1.5 z-10 origin-bottom-left scale-90 sm:bottom-2 sm:left-2 sm:scale-100">
                          <TrailerModalButton
                            youtubeUrl={film.youtube_trailer_url}
                            title={film.title}
                            variant="pill"
                          />
                        </div>
                      )}
                    </div>

                    <div className="p-2 sm:p-3">
                      <h3 className="line-clamp-1 font-[family-name:var(--font-oswald)] text-xs font-bold uppercase text-white group-hover:text-amber-300 sm:text-base">
                        <Link href={'/films/' + film.slug}>{film.title}</Link>
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-[10px] text-amber-100/65 sm:mt-1 sm:text-xs">
                        {Array.isArray(film.genres) && film.genres.length > 0
                          ? film.genres.join(' • ')
                          : film.language || 'Dzongkha'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </ScrollReveal>

      {/* 6. Film Professionals Spotlight */}
      <ScrollReveal>
        <section
          aria-labelledby="professionals-heading"
          className="border-t border-zinc-200/80 bg-[#EEF6FF]/60 py-12"
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                  Verified Industry Directory ({totalProsCount}+ Members)
                </span>
                <h2
                  id="professionals-heading"
                  className="mt-1 border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-3xl"
                >
                  Bhutanese Film Professionals
                </h2>
              </div>
              <Link
                href="/professionals"
                className="text-sm font-bold text-[#2C1A12] hover:text-[#B45309] hover:underline"
              >
                Browse &amp; Hire Talent &rarr;
              </Link>
            </div>

            {professionals.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
                Registered members from Members Directory will appear here
                automatically.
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
                      href={'/professionals/' + (pro.slug || pro.id)}
                      className="mt-4 block w-full rounded-lg bg-[#F3F4F7] py-2 text-xs font-bold text-[#2C1A12] transition hover:bg-[#2C1A12] hover:text-white"
                    >
                      View Profile &amp; Hire
                    </Link>
                  </div>
                ))}
              </div>
            )}

            {/* Filming in Bhutan Production CTA Banner */}
            <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-amber-700/25 bg-[#2C1A12] p-6 text-white sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Production &amp; Line Services
                </p>
                <h3 className="mt-0.5 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase sm:text-2xl">
                  Filming in Bhutan? Hire Certified Local Crew &amp; Cast
                </h3>
                <p className="mt-1 text-xs text-amber-100/80 sm:text-sm">
                  Connect directly with vetted Bhutanese directors, DPs, sound
                  engineers, and performers through FAB.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Link
                  href="/professionals"
                  className="rounded-lg bg-[#D97706] px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-[#B45309] sm:text-sm"
                >
                  Browse Talent Directory &rarr;
                </Link>
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

         {/* 7. Browse by Craft & Genre Discovery Strip */}
      <section
        aria-labelledby="discover-strip-heading"
        className="border-t border-zinc-200 bg-white py-10"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <h2
            id="discover-strip-heading"
            className="mb-5 border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-2xl"
          >
            Explore BMDB by Genre &amp; Craft
          </h2>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            <Link
              href="/films?genre=Drama"
              className="fab-card-hover group rounded-xl border border-zinc-200 bg-[#F9FBFC] p-3.5 transition hover:border-[#B45309] hover:bg-white"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                Genre
              </span>
              <p className="mt-0.5 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-[#2C1A12] group-hover:text-[#B45309]">
                Drama &rsaquo;
              </p>
            </Link>

            <Link
              href="/films?genre=Historical"
              className="fab-card-hover group rounded-xl border border-zinc-200 bg-[#F9FBFC] p-3.5 transition hover:border-[#B45309] hover:bg-white"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                Genre
              </span>
              <p className="mt-0.5 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-[#2C1A12] group-hover:text-[#B45309]">
                Historical &rsaquo;
              </p>
            </Link>

            <Link
              href="/films?genre=Thriller"
              className="fab-card-hover group rounded-xl border border-zinc-200 bg-[#F9FBFC] p-3.5 transition hover:border-[#B45309] hover:bg-white"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                Genre
              </span>
              <p className="mt-0.5 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-[#2C1A12] group-hover:text-[#B45309]">
                Thriller &rsaquo;
              </p>
            </Link>

            <Link
              href="/films?genre=Documentary"
              className="fab-card-hover group rounded-xl border border-zinc-200 bg-[#F9FBFC] p-3.5 transition hover:border-[#B45309] hover:bg-white"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                Genre
              </span>
              <p className="mt-0.5 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-[#2C1A12] group-hover:text-[#B45309]">
                Documentary &rsaquo;
              </p>
            </Link>

            <Link
              href="/professionals?role=Director"
              className="fab-card-hover group rounded-xl border border-zinc-200 bg-[#F9FBFC] p-3.5 transition hover:border-[#B45309] hover:bg-white"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                Crew
              </span>
              <p className="mt-0.5 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-[#2C1A12] group-hover:text-[#B45309]">
                Directors &rsaquo;
              </p>
            </Link>

            <Link
              href="/professionals?role=Actor"
              className="fab-card-hover group rounded-xl border border-zinc-200 bg-[#F9FBFC] p-3.5 transition hover:border-[#B45309] hover:bg-white"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                Cast
              </span>
              <p className="mt-0.5 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-[#2C1A12] group-hover:text-[#B45309]">
                Actors &rsaquo;
              </p>
            </Link>

            <Link
              href="/professionals?role=Cinematographer"
              className="fab-card-hover group rounded-xl border border-zinc-200 bg-[#F9FBFC] p-3.5 transition hover:border-[#B45309] hover:bg-white"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                Crew
              </span>
              <p className="mt-0.5 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-[#2C1A12] group-hover:text-[#B45309]">
                Cinematographers &rsaquo;
              </p>
            </Link>

            <Link
              href="/professionals?role=Music"
              className="fab-card-hover group rounded-xl border border-zinc-200 bg-[#F9FBFC] p-3.5 transition hover:border-[#B45309] hover:bg-white"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                Crew
              </span>
              <p className="mt-0.5 font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-[#2C1A12] group-hover:text-[#B45309]">
                Music &amp; Sound &rsaquo;
              </p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
