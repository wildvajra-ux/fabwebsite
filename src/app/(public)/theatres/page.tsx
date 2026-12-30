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
          address: {
            '@type': 'PostalAddress',
            addressLocality: t.city_town || t.dzongkhag || 'Thimphu',
            addressCountry: t.region_type === 'bhutan' ? 'BT' : t.abroad_country || '',
          },
        },
      })),
    },
  };

  return (
    <div className="pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Unified Box Office & Theatres Header */}
      <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-8 lg:px-12">
        <header className="border-b border-zinc-200 pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 font-semibold text-zinc-500"
            >
              <Link href="/" className="hover:text-[#2C1A12]">
                Home
              </Link>
              <span>/</span>
              <Link href="/films" className="hover:text-[#2C1A12]">
                Cinema &amp; Talent
              </Link>
              <span>/</span>
              <span className="font-bold uppercase tracking-wider text-[#B45309]">
                Theatres &amp; Screenings
              </span>
            </nav>

            <a
              href="#box-office-schedule"
              className="text-xs font-bold text-[#B45309] underline decoration-amber-400/70 underline-offset-4 transition hover:text-[#78350F]"
            >
              Jump to Daily Showtime Board &darr;
            </a>
          </div>

          <h1 className="mt-2 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
            Theatres, Showtimes &amp; Screenings
          </h1>
          <p className="mt-2 max-w-3xl text-xs text-zinc-600 sm:text-base">
            Explore cinema halls across Bhutan’s 20 Dzongkhags, check daily showtimes and Next Change rotations, or view diaspora screenings in New York, Australia, and Canada.
          </p>
        </header>

        {/* Interactive Bhutan Map & Venue Directory */}
        <div className="mt-6">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
                Loading cinema halls and showtimes...
              </div>
            }
          >
            <BhutanTheatresClient theatres={theatreList} features={features} />
          </Suspense>
        </div>
      </div>

      {/* Unified Daily Showtime & Releases Board */}
      {screeningSlots.length > 0 && (
        <section
          id="box-office-schedule"
          aria-label="Daily Box Office Showtimes"
          className="mt-10 scroll-mt-24 border-t border-zinc-200 pt-8"
        >
          <NowShowingBoard items={screeningSlots} />
        </section>
      )}
    </div>
  );
}
