import type { Metadata } from 'next';
import Link from 'next/link';
import { createServerSupabase } from '@/lib/supabase/server';
import {
  NowShowingBoard,
  type ScreeningSlot,
} from '@/components/public/NowShowingBoard';
import { ScrollReveal } from '@/components/public/ScrollReveal';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Now Showing, Screenings & Releases — Bhutan Cinema Schedule',
  description:
    'Check daily showtimes across Thimphu (4 theatres), Paro (1 theatre), Dzongkhags, diaspora screenings abroad, weekly Next Change lineups, and new Bhutanese film releases.',
};

export default async function ScreeningsPage() {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from('screenings')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  const screenings = (data || []) as ScreeningSlot[];

  return (
    <div className="pb-12">
      {/* Page Header */}
      <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-8 lg:px-12">
        <div className="border-b border-zinc-200 pb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
            Box Office &amp; Exhibition Schedule
          </span>
          <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
            Screenings &amp; New Releases
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
            Daily theatre timings across Thimphu and Paro, upcoming weekly Next Change rotations, and international diaspora screenings.
          </p>
        </div>
      </div>

      {/* Interactive Cinema Board */}
      <NowShowingBoard items={screenings} />

      {/* Theatre & Distribution Info Strip */}
      <ScrollReveal>
        <div className="mx-auto mt-4 max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-[#2C1A12]">
                Looking for Cinema Hall Addresses &amp; Diaspora Venues?
              </h2>
              <p className="mt-1 text-sm text-zinc-600">
                View our complete directory of cinema halls across Bhutan and international screening partners.
              </p>
            </div>
            <Link
              href="/theatres"
              className="shrink-0 rounded-lg bg-[#2C1A12] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#B45309]"
            >
              Theatres Across Bhutan &amp; Abroad →
            </Link>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
