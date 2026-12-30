'use client';

import { useState } from 'react';
import Link from 'next/link';

export interface ScreeningSlot {
  id: string;
  category: 'thimphu' | 'paro' | 'abroad_dzongkhag' | 'next_change' | 'new_release';
  film_title: string;
  venue_name: string;
  location: string;
  showtimes: string;
  release_note?: string;
}

const TABS = [
  { id: 'thimphu', label: 'Now Showing: Thimphu (4 Theatres)' },
  { id: 'paro', label: 'Paro (1 Theatre)' },
  { id: 'abroad_dzongkhag', label: 'Across Bhutan & Abroad' },
  { id: 'next_change', label: 'Next Change (Weekly)' },
  { id: 'new_release', label: 'New Releases' },
] as const;

const FALLBACK_SCREENINGS: ScreeningSlot[] = [
  {
    id: 't1',
    category: 'thimphu',
    film_title: 'Current Feature Screening',
    venue_name: 'Lugar Theatre',
    location: 'Norzin Lam, Thimphu',
    showtimes: '11:30 AM • 2:30 PM • 5:30 PM • 8:30 PM',
    release_note: 'Daily Shows',
  },
  {
    id: 't2',
    category: 'thimphu',
    film_title: 'Current Feature Screening',
    venue_name: 'Trowa Theatre',
    location: 'Changlam, Thimphu',
    showtimes: '12:00 PM • 3:00 PM • 6:00 PM',
    release_note: 'Daily Shows',
  },
  {
    id: 't3',
    category: 'thimphu',
    film_title: 'Current Feature Screening',
    venue_name: 'City Cinema',
    location: 'Olakha, Thimphu',
    showtimes: '1:00 PM • 4:30 PM • 7:30 PM',
    release_note: 'Daily Shows',
  },
  {
    id: 't4',
    category: 'thimphu',
    film_title: 'Current Feature Screening',
    venue_name: 'Kuenphen Cinema Hall',
    location: 'Babesa, Thimphu',
    showtimes: '2:00 PM • 6:00 PM',
    release_note: 'Daily Shows',
  },
  {
    id: 'p1',
    category: 'paro',
    film_title: 'Current Feature Screening',
    venue_name: 'Paro Cinema Hall',
    location: 'Paro Town',
    showtimes: '1:30 PM • 5:30 PM',
    release_note: 'Now Showing',
  },
  {
    id: 'a1',
    category: 'abroad_dzongkhag',
    film_title: 'Regional & Diaspora Tour',
    venue_name: 'Phuentsholing, Gelephu & International Hubs',
    location: 'Bhutan & Diaspora (Australia, USA, Canada)',
    showtimes: 'Weekend Community Screenings',
    release_note: 'Tour Schedule',
  },
  {
    id: 'nc1',
    category: 'next_change',
    film_title: 'Upcoming Friday Weekly Lineup',
    venue_name: 'Thimphu & Paro Theatres',
    location: 'Nationwide Rotation',
    showtimes: 'Starting Upcoming Friday',
    release_note: 'Next Change',
  },
  {
    id: 'nr1',
    category: 'new_release',
    film_title: 'Latest Certified Bhutanese Premiere',
    venue_name: 'Premiering in Thimphu',
    location: 'Thimphu & Major Towns',
    showtimes: 'Check Theatre Box Office',
    release_note: 'New Release',
  },
];

export function NowShowingBoard({ items }: { items?: ScreeningSlot[] }) {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]['id']>('thimphu');
  const source = items && items.length > 0 ? items : FALLBACK_SCREENINGS;
  const visible = source.filter((item) => item.category === activeTab);

  return (
    <section
      id="now-showing"
      aria-labelledby="box-office-heading"
      className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs sm:p-8">
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 pb-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                Cinema Box Office • At a Glance
              </span>
            </div>
            <h2
              id="box-office-heading"
              className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-3xl"
            >
              Now Showing &amp; Upcoming Releases
            </h2>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link href="/theatres" className="text-[#2C1A12] hover:text-[#B45309] hover:underline">
              All Theatres →
            </Link>
            <Link href="/theatres#box-office-schedule" className="text-[#B45309] hover:underline">
              Full Schedule →
            </Link>
          </div>
        </div>

        {/* Scrollable Mobile-Friendly Category Tabs */}
        <div
          role="tablist"
          aria-label="Cinema Screening Categories"
          className="mt-5 flex gap-2 overflow-x-auto pb-2"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 rounded-lg px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                  isActive
                    ? 'bg-[#2C1A12] text-white shadow-xs'
                    : 'bg-[#F3F4F7] text-zinc-700 hover:bg-[#EEF6FF] hover:text-[#2C1A12]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Screening Cards Grid */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((slot, idx) => (
            <article
              key={slot.id}
              style={{ animationDelay: `${idx * 65}ms` }}
              className="fab-card-hover animate-page-enter flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-[#F9FBFC] p-5 hover:border-[#B45309]/50 hover:bg-[#EEF6FF]/40"
            >

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#2C1A12]/10 px-2 py-0.5 text-[11px] font-bold text-[#2C1A12]">
                    {slot.venue_name}
                  </span>
                  {slot.release_note && (
                    <span className="text-[11px] font-semibold text-[#B45309]">
                      {slot.release_note}
                    </span>
                  )}
                </div>

                <h3 className="mt-2.5 font-[family-name:var(--font-oswald)] text-lg font-bold uppercase text-zinc-900">
                  {slot.film_title}
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500">{slot.location}</p>
              </div>

              <div className="mt-4 border-t border-zinc-200/70 pt-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Showtimes
                </p>
                <p className="mt-0.5 text-xs font-semibold text-[#2C1A12]">
                  {slot.showtimes}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
