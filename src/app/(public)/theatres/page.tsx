import { Suspense } from 'react';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createServerSupabase } from '@/lib/supabase/server';
import {
  BhutanTheatresClient,
  type GeoFeature,
  type PublicTheatre,
} from '@/components/public/BhutanTheatresClient';

export const revalidate = 60;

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

  const [features, { data: theatres }] = await Promise.all([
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
  ]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      <header className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Cinema Halls &amp; Diaspora Screenings
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
          Theatres Across Bhutan &amp; Abroad
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-zinc-600 sm:text-base">
          Explore cinema halls across Bhutan’s 20 Dzongkhags or view diaspora screenings in New York, Australia, and Canada. Tap any showtime to book directly via WhatsApp.
        </p>
      </header>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
              Loading cinema halls and showtimes...
            </div>
          }
        >
          <BhutanTheatresClient
            theatres={(theatres as unknown as PublicTheatre[]) || []}
            features={features}
          />
        </Suspense>
      </div>
    </div>
  );
}
