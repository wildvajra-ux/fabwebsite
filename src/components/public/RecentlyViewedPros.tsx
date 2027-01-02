'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export interface RecentProItem {
  id: string;
  slug: string;
  display_name: string;
  professional_category: string | null;
  profile_pic_url: string | null;
}

const STORAGE_KEY = 'fab_recently_viewed_pros';
const MAX_ITEMS = 8;

export function RecentlyViewedPros({
  currentPro,
}: {
  currentPro: RecentProItem;
}) {
  const [recentPros, setRecentPros] = useState<RecentProItem[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed: RecentProItem[] = raw ? JSON.parse(raw) : [];

      const filtered = parsed.filter(
        (item) => item.id !== currentPro.id && item.slug !== currentPro.slug
      );

      const updated = [currentPro, ...filtered].slice(0, MAX_ITEMS);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setRecentPros(updated);
    } catch {
      setRecentPros([currentPro]);
    }
  }, [currentPro]);

  function handleClearAll() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setRecentPros([]);
  }

  if (recentPros.length === 0) return null;

  return (
    <section
      aria-labelledby="recently-viewed-pros-heading"
      className="-mb-16 mt-16 bg-[#2C1A12] py-10 text-white"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2
            id="recently-viewed-pros-heading"
            className="border-l-4 border-[#D97706] pl-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-white"
          >
            Recently Viewed Talent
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
          {recentPros.map((item) => (
            <Link
              key={item.id}
              href={'/professionals/' + (item.slug || item.id)}
              className="group flex flex-col items-center rounded-xl border border-white/10 bg-[#3B2419] p-3 text-center transition hover:-translate-y-1 hover:border-[#D97706]"
            >
              <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-amber-500/30 bg-[#1F120C]">
                {item.profile_pic_url ? (
                  <Image
                    src={item.profile_pic_url}
                    alt={item.display_name}
                    fill
                    sizes="64px"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-[family-name:var(--font-oswald)] text-lg font-bold text-amber-300">
                    {item.display_name?.charAt(0) || 'F'}
                  </div>
                )}
              </div>
              <p className="mt-2.5 line-clamp-1 text-xs font-bold text-white group-hover:text-amber-300">
                {item.display_name}
              </p>
              <p className="mt-0.5 line-clamp-1 text-[10px] text-amber-100/65">
                {item.professional_category || 'Film Professional'}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
