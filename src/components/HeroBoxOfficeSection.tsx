import Link from 'next/link';
import Image from 'next/image';
import { TrailerModalButton } from '@/components/public/TrailerModalButton';

type SlotKey =
  | 'thimphu'
  | 'paro'
  | 'bhutan_abroad'
  | 'next_change'
  | 'new_releases';

export interface BoxOfficeFilmRef {
  id: string;
  slug: string | null;
  title: string;
  poster_url: string | null;
  youtube_trailer_url?: string | null;
}


export interface BoxOfficeScreeningRef {
  id: string;
  theatre_id: string;
  film_id: string;
  status: 'now_showing' | 'next_change' | 'coming_soon';
  screening_dates: string;
  showtimes: string[];
  films?: BoxOfficeFilmRef | null;
}

export interface BoxOfficeTheatreRef {
  id: string;
  name: string;
  region_type: 'bhutan' | 'abroad';
  dzongkhag: string | null;
  location_name: string | null;
  abroad_country: string | null;
  city_town: string | null;
  address: string | null;
  is_active: boolean;
  theatre_screenings?: BoxOfficeScreeningRef[];
}

export interface BoxOfficePinnedSlotRow {
  slot_key: SlotKey;
  slot_label: string;
  theatre_id: string | null;
  film_id: string | null;
  custom_dates: string | null;
  custom_showtimes: string | null;
  theatres?: {
    id: string;
    name: string;
    region_type: 'bhutan' | 'abroad';
    dzongkhag: string | null;
    location_name: string | null;
    abroad_country: string | null;
    city_town: string | null;
    address: string | null;
  } | null;
  films?: BoxOfficeFilmRef | null;
}

const ORDERED_SLOTS: { key: SlotKey; label: string }[] = [
  { key: 'thimphu', label: 'Now Showing • Thimphu' },
  { key: 'paro', label: 'Now Showing • Paro' },
  { key: 'bhutan_abroad', label: 'Across Bhutan & Abroad' },
  { key: 'next_change', label: 'Next Change (Weekly)' },
  { key: 'new_releases', label: 'New Releases' },
];

export default function HeroBoxOfficeSection({
  theatres = [],
  pinnedSlots = [],
}: {
  theatres?: BoxOfficeTheatreRef[];
  pinnedSlots?: BoxOfficePinnedSlotRow[];
}) {
  const fiveCards = ORDERED_SLOTS.map((slotMeta) => {
    const pinned = pinnedSlots.find((p) => p.slot_key === slotMeta.key);

    if (pinned && (pinned.films || pinned.theatres)) {
      const t = pinned.theatres;
      const f = pinned.films;
      const matchingScr = theatres
        .find((th) => th.id === pinned.theatre_id)
        ?.theatre_screenings?.find((sc) => sc.film_id === pinned.film_id);

      const loc = t
        ? t.region_type === 'bhutan'
          ? [t.address || t.location_name, t.dzongkhag].filter(Boolean).join(', ')
          : [t.city_town, t.abroad_country].filter(Boolean).join(', ')
        : 'Bhutan';

      return {
        key: slotMeta.key,
        categoryLabel: slotMeta.label,
        theatreName: t?.name || 'Featured Venue',
        badgeRight:
          pinned.custom_dates || matchingScr?.screening_dates || 'Now Showing',
        title: f?.title ? f.title.toUpperCase() : 'FEATURED SCREENING',
        subtitle: loc || 'Bhutan',
        showtimes:
          pinned.custom_showtimes ||
          (matchingScr?.showtimes?.length
            ? matchingScr.showtimes.join(' • ')
            : 'Check Full Schedule'),
        posterUrl: f?.poster_url || null,
        trailerUrl: f?.youtube_trailer_url || null,
        href:
          t?.id || pinned.theatre_id
            ? `/theatres?theatre=${encodeURIComponent(t?.id || pinned.theatre_id || '')}`
            : '/theatres',
      };
    }

    for (const t of theatres) {
      for (const s of t.theatre_screenings || []) {
        const matches =
          (slotMeta.key === 'thimphu' &&
            s.status === 'now_showing' &&
            t.region_type === 'bhutan' &&
            t.dzongkhag === 'Thimphu') ||
          (slotMeta.key === 'paro' &&
            s.status === 'now_showing' &&
            t.region_type === 'bhutan' &&
            t.dzongkhag === 'Paro') ||
          (slotMeta.key === 'bhutan_abroad' &&
            s.status === 'now_showing' &&
            (t.region_type === 'abroad' ||
              (t.dzongkhag !== 'Thimphu' && t.dzongkhag !== 'Paro'))) ||
          (slotMeta.key === 'next_change' && s.status === 'next_change') ||
          (slotMeta.key === 'new_releases' && s.status === 'coming_soon');

        if (matches) {
          const loc =
            t.region_type === 'bhutan'
              ? [t.address || t.location_name, t.dzongkhag]
                  .filter(Boolean)
                  .join(', ')
              : [t.city_town, t.abroad_country].filter(Boolean).join(', ');

          return {
            key: slotMeta.key,
            categoryLabel: slotMeta.label,
            theatreName: t.name,
            badgeRight: s.screening_dates || 'Daily Shows',
            title: s.films?.title
              ? s.films.title.toUpperCase()
              : 'FEATURED SCREENING',
            subtitle: loc || 'Bhutan',
            showtimes: s.showtimes?.length
              ? s.showtimes.join(' • ')
              : 'Check Full Schedule',
            posterUrl: s.films?.poster_url || null,
            trailerUrl: s.films?.youtube_trailer_url || null,
            href: t.id ? `/theatres?theatre=${encodeURIComponent(t.id)}` : '/theatres',
          };
        }
      }
    }

    return {
      key: slotMeta.key,
      categoryLabel: slotMeta.label,
      theatreName: 'TBA',
      badgeRight: 'Upcoming',
      title: 'TO BE ANNOUNCED',
      subtitle: 'Schedule updating soon',
      showtimes: 'View All Theatres',
      posterUrl: null,
      trailerUrl: null,
      href: '/theatres',
    };

  });
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-8 lg:px-12">
      <div className="sm:rounded-3xl sm:border sm:border-zinc-200/90 sm:bg-white sm:p-7 sm:shadow-xs">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-800">
                Cinema Box Office • At a Glance
              </span>
            </div>
            <h2 className="mt-0.5 text-2xl font-black tracking-tight text-zinc-900 sm:text-3xl">
              NOW SHOWING &amp; UPCOMING RELEASES
            </h2>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link
              href="/theatres"
              className="text-zinc-800 transition hover:text-amber-700"
            >
              All 20 Dzongkhags →
            </Link>
            <Link
              href="/theatres"
              className="text-amber-700 transition hover:text-amber-800"
            >
              Full Schedule →
            </Link>
          </div>
        </div>

        {/* 5 Fixed Category Cards Grid */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {fiveCards.map((card, idx) => (
            <div
              key={card.key}
              className={`group flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-2xs transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md ${
                idx === 1 ? 'hidden lg:flex' : 'flex'
              }`}
            >
              {/* Category Header Strip */}
              <Link
                href={card.href}
                className="block truncate border-b border-zinc-100 bg-[#2C1A12] px-2 py-1 text-center text-[9px] font-bold uppercase tracking-wider text-amber-300 sm:px-3 sm:py-1.5 sm:text-[10px]"
              >
                {card.categoryLabel}
              </Link>

              {/* Full-Bleed Rectangular Poster + Bottom-Left Trailer Pill */}
              <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#1e120d] sm:aspect-[3/4]">
                <Link href={card.href} className="block h-full w-full">
                  {card.posterUrl ? (
                    <Image
                      src={card.posterUrl}
                      alt={`${card.title} — ${card.theatreName}`}
                      fill
                      sizes="(max-width: 1024px) 50vw, 20vw"
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center p-3 text-center text-xs font-bold uppercase tracking-wide text-amber-200/70">
                      {card.title}
                    </div>
                  )}
                </Link>

                {/* Top Theatre & Date Badges */}
                <div className="pointer-events-none absolute inset-x-1.5 top-1.5 flex items-center justify-end gap-1 sm:inset-x-2.5 sm:top-2.5 sm:justify-between sm:gap-1.5">
                  <span className="hidden min-w-0 truncate rounded bg-white/95 px-2 py-0.5 text-[10px] font-bold text-zinc-900 shadow-xs sm:inline-block">
                    {card.theatreName}
                  </span>
                  <span className="shrink-0 rounded bg-[#2C1A12]/90 px-1.5 py-0.5 text-[9px] font-bold text-amber-300 shadow-xs sm:px-2 sm:text-[10px]">
                    {card.badgeRight}
                  </span>
                </div>

                {/* Instant Trailer Modal Pill (Zero Iframe Until Clicked) */}
                {card.trailerUrl && (
                  <div className="absolute bottom-2 left-2 z-10 sm:bottom-2.5 sm:left-2.5">
                    <TrailerModalButton
                      youtubeUrl={card.trailerUrl}
                      title={card.title}
                      variant="pill"
                    />
                  </div>
                )}
              </div>

              {/* Compact Info Footer */}
              <Link
                href={card.href}
                className="block bg-white px-2.5 py-2 sm:px-3 sm:py-2.5"
              >
                <h3 className="truncate text-xs font-black tracking-tight text-zinc-900 group-hover:text-amber-800 sm:text-sm">
                  {card.title}
                </h3>
                <p className="mt-0.5 truncate text-[10px] text-zinc-500 sm:text-[11px]">
                  {card.theatreName} •{' '}
                  <span className="font-semibold text-zinc-800">
                    {card.showtimes}
                  </span>
                </p>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
