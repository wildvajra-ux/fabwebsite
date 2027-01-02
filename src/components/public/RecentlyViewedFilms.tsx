'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export interface RecentFilmItem {
  id: string;
  slug: string;
  title: string;
  release_year: number;
  poster_url: string | null;
}

const STORAGE_KEY = 'fab_recently_viewed_films';
const MAX_ITEMS = 8;

export function RecentlyViewedFilms({
  currentFilm,
}: {
  currentFilm: RecentFilmItem;
}) {
  const [recentFilms, setRecentFilms] = useState<RecentFilmItem[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed: RecentFilmItem[] = raw ? JSON.parse(raw) : [];

      const filtered = parsed.filter(
        (item) => item.id !== currentFilm.id && item.slug !== currentFilm.slug
      );

      const updated = [currentFilm, ...filtered].slice(0, MAX_ITEMS);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setRecentFilms(updated);
    } catch {
      setRecentFilms([currentFilm]);
    }
  }, [currentFilm]);

  function handleClearAll() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setRecentFilms([]);
  }

  if (recentFilms.length === 0) return null;

  return (
    <section
      aria-labelledby="recently-viewed-heading"
      className="-mb-16 mt-16 bg-[#2C1A12] py-10 text-white"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2
            id="recently-viewed-heading"
            className="border-l-4 border-[#D97706] pl-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-white"
          >
            Recently Viewed
          </h2>
          <button
            type="button"
            onClick={handleClearAll}
            className="text-xs font-semibold text-amber-300 transition hover:text-amber-200 hover:underline"
          >
            Clear all
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {recentFilms.map((item) => (
            <Link
              key={item.id}
              href={`/films/${item.slug || item.id}`}
              className="group block overflow-hidden rounded-xl border border-white/10 bg-[#3B2419] transition hover:-translate-y-1 hover:border-[#D97706]"
            >
              <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#1F120C]">
                {item.poster_url ? (
                  <Image
                    src={item.poster_url}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 12vw"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-3 text-center font-[family-name:var(--font-oswald)] text-xs font-bold uppercase text-amber-200/80">
                    {item.title}
                  </div>
                )}
              </div>
              <div className="p-2.5">
                <p className="line-clamp-1 text-xs font-bold text-white group-hover:text-amber-300">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[11px] text-amber-100/60">
                  {item.release_year}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
