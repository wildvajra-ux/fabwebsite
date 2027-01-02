import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createServerSupabase } from '@/lib/supabase/server';
import {
  BhutanTheatresClient,
  type GeoFeature,
  type PublicTheatre,
} from '@/components/public/BhutanTheatresClient';
import {
  NowShowingBoard,
  type ScreeningSlot,
} from '@/components/public/NowShowingBoard';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Theatres, Showtimes & Screenings Across Bhutan & Abroad — FAB',
  description:
    'Explore cinema halls across Bhutan’s 20 Dzongkhags, daily showtimes, weekly Next Change lineups, and diaspora screenings in New York, Australia, and Canada.',
};

async function getBhutanGeoJson(): Promise<GeoFeature[]> {
  try {
    const filePath = path.join(
      process.cwd(),
      'public',
      'bhutan-dzongkhags.json'
    );
    const raw = await fs.readFile(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return (parsed.features as GeoFeature[]) || [];
  } catch {
    return [];
  }
}

export default async function TheatresPage() {
  const supabase = await createServerSupabase();

  const [features, { data: theatres }, { data: screeningsData }] =
    await Promise.all([
      getBhutanGeoJson(),
      supabase
        .from('theatres')
        .select(
          `
          id,
          name,
          region_type,
          dzongkhag,
          location_type,
          location_name,
          abroad_country,
          city_town,
          address,
          whatsapp_number,
          ticket_info,
          theatre_screenings (
            id,
            status,
            screening_dates,
            showtimes,
            ticket_price,
            films (
              id,
              slug,
              title,
              release_year,
              language,
              poster_url
            )
          )
        `
        )
        .eq('is_active', true)
        .order('name', { ascending: true }),
      supabase
        .from('screenings')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true }),
    ]);

  const theatreList = (theatres as unknown as PublicTheatre[]) || [];
  const screeningSlots = (screeningsData || []) as ScreeningSlot[];

  const bhutanHallsCount = theatreList.filter(
    (t) => t.region_type === 'bhutan'
  ).length;
  const abroadHallsCount = theatreList.filter(
    (t) => t.region_type !== 'bhutan'
  ).length;
  const activeScreeningsCount = theatreList.reduce(
    (sum, t) => sum + (t.theatre_screenings?.length || 0),
    0
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Theatres, Showtimes & Screenings Across Bhutan & Abroad',
    description:
      'Interactive map of cinema halls across Bhutan’s 20 Dzongkhags, daily box office showtimes, and international diaspora screenings.',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: theatreList.map((t, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'MovieTheater',
          name: t.name,
          telephone: t.whatsapp_number || undefined,
          address: {
            '@type': 'PostalAddress',
            streetAddress: t.address || undefined,
            addressLocality: t.city_town || t.dzongkhag || 'Thimphu',
            addressRegion: t.dzongkhag || undefined,
            addressCountry:
              t.region_type === 'bhutan' ? 'BT' : t.abroad_country || '',
          },
          event: (t.theatre_screenings || []).map((sc: any) => ({
            '@type': 'ScreeningEvent',
            name: sc.films?.title
              ? sc.films.title + ' at ' + t.name
              : 'Screening at ' + t.name,
            workPresented: sc.films?.title
              ? {
                  '@type': 'Movie',
                  name: sc.films.title,
                  dateCreated: sc.films.release_year
                    ? String(sc.films.release_year)
                    : undefined,
                }
              : undefined,
          })),
        },
      })),
    },
  };
  return (
    <div className="bg-[#F9FBFC] pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. DARK ESPRESSO CINEMA & BOX OFFICE HERO */}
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
              Cinema &amp; Talent
            </Link>
            <span>/</span>
            <span className="text-amber-300">Theatres &amp; Screenings</span>
          </nav>

          {/* Title & Live Stats */}
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Nationwide Box Office &amp; Diaspora Screenings
              </span>
              <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-white sm:text-5xl">
                Theatres, Showtimes &amp; Screenings
              </h1>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-amber-100/80 sm:text-base">
                Explore cinema halls across Bhutan’s 20 Dzongkhags, check daily
                showtimes and Next Change rotations, or view diaspora screenings
                in New York, Australia, and Canada.
              </p>
            </div>

            {/* Live Venue & Screening Stat Cards */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-center sm:px-5">
                <p className="font-[family-name:var(--font-oswald)] text-xl font-bold text-amber-300 sm:text-2xl">
                  {bhutanHallsCount}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-100/70 sm:text-[11px]">
                  Bhutan Halls
                </p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-center sm:px-5">
                <p className="font-[family-name:var(--font-oswald)] text-xl font-bold text-amber-300 sm:text-2xl">
                  {abroadHallsCount}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-100/70 sm:text-[11px]">
                  Abroad Venues
                </p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-center sm:px-5">
                <p className="font-[family-name:var(--font-oswald)] text-xl font-bold text-amber-300 sm:text-2xl">
                  {activeScreeningsCount}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-100/70 sm:text-[11px]">
                  Active Shows
                </p>
              </div>
            </div>
          </div>

          {/* Quick Jump & Action Pills */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-5">
            <a
              href="#dzongkhag-theatres"
              className="rounded-full bg-[#D97706] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#B45309]"
            >
              Interactive Dzongkhag Map
            </a>
            {screeningSlots.length > 0 && (
              <a
                href="#box-office-schedule"
                className="rounded-full border border-white/25 bg-white/5 px-4 py-1.5 text-xs font-bold text-amber-100 transition hover:bg-white/15"
              >
                Daily Showtime Board &darr;
              </a>
            )}
            <Link
              href="/films"
              className="rounded-full border border-white/25 bg-white/5 px-4 py-1.5 text-xs font-bold text-amber-100 transition hover:bg-white/15"
            >
              Browse BMDB Films &rsaquo;
            </Link>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE BHUTAN MAP & VENUE DIRECTORY */}
      <section
        id="dzongkhag-theatres"
        aria-labelledby="dzongkhag-theatres-heading"
        className="mx-auto max-w-[1440px] scroll-mt-24 px-4 pt-8 sm:px-8 lg:px-12"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2
            id="dzongkhag-theatres-heading"
            className="border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12]"
          >
            Cinema Halls by Dzongkhag &amp; Region
          </h2>
        </div>

        <Suspense
          fallback={
            <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
              Loading cinema halls and showtimes...
            </div>
          }
        >
          <BhutanTheatresClient theatres={theatreList} features={features} />
        </Suspense>
      </section>

      {/* 3. UNIFIED DAILY SHOWTIME & RELEASES BOARD */}
      {screeningSlots.length > 0 && (
        <section
          id="box-office-schedule"
          aria-labelledby="box-office-heading"
          className="mt-12 scroll-mt-24 border-t border-zinc-200 pt-10"
        >
          <div className="mx-auto mb-5 max-w-[1440px] px-4 sm:px-8 lg:px-12">
            <h2
              id="box-office-heading"
              className="border-l-4 border-[#B45309] pl-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12]"
            >
              Daily Box Office Showtimes &amp; Releases
            </h2>
          </div>
          <NowShowingBoard items={screeningSlots} />
        </section>
      )}
    </div>
  );
}
