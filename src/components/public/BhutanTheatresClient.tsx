'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

export type ScreeningStatus = 'now_showing' | 'next_change' | 'coming_soon';
export type AbroadCountry = 'New York' | 'Australia' | 'Canada';

export interface PublicFilm {
  id: string;
  slug: string;
  title: string;
  release_year: number | null;
  language: string | null;
  poster_url: string | null;
}

export interface PublicScreening {
  id: string;
  status: ScreeningStatus;
  screening_dates: string;
  showtimes: string[];
  ticket_price: string | null;
  films: PublicFilm | null;
}

export interface PublicTheatre {
  id: string;
  name: string;
  region_type: 'bhutan' | 'abroad';
  dzongkhag: string | null;
  location_type: string | null;
  location_name: string | null;
  abroad_country: AbroadCountry | null;
  city_town: string | null;
  address: string | null;
  whatsapp_number: string;
  ticket_info: string | null;
  theatre_screenings: PublicScreening[];
}

export interface GeoFeature {
  properties: {
    shapeName: string;
    shapeISO?: string;
  };
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: number[][][] | number[][][][];
  };
}

interface BhutanTheatresClientProps {
  theatres: PublicTheatre[];
  features: GeoFeature[];
}

const ABROAD_COUNTRIES: AbroadCountry[] = ['New York', 'Australia', 'Canada'];

const STATUS_BADGES: Record<
  ScreeningStatus,
  { label: string; className: string }
> = {
  now_showing: {
    label: 'Now Showing',
    className: 'bg-emerald-600 text-white',
  },
  next_change: {
    label: 'Next Change',
    className: 'bg-[#B45309] text-white',
  },
  coming_soon: {
    label: 'Coming Soon',
    className: 'bg-[#2C1A12] text-amber-200',
  },
};

function normalizeDzongkhag(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.toLowerCase() === 'thimpu') return 'Thimphu';
  return trimmed;
}

function buildWhatsAppHref(
  whatsappNumber: string,
  theatreName: string,
  filmTitle: string,
  dates: string,
  showtime?: string
): string {
  const digits = whatsappNumber.replace(/[^\d]/g, '');
  const timeText = showtime ? ` at ${showtime}` : '';
  const msg = `Kuzuzangpo! I would like to book tickets for "${filmTitle}" at ${theatreName} (${dates}${timeText}).`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}

function useBhutanSvgPolygons(features: GeoFeature[]) {
  return useMemo(() => {
    let minLon = Infinity;
    let maxLon = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;

    for (const f of features) {
      const rings =
        f.geometry.type === 'Polygon'
          ? (f.geometry.coordinates as number[][][])
          : (f.geometry.coordinates as number[][][][]).flat();
      for (const ring of rings) {
        for (const [lon, lat] of ring) {
          if (lon < minLon) minLon = lon;
          if (lon > maxLon) maxLon = lon;
          if (lat < minLat) minLat = lat;
          if (lat > maxLat) maxLat = lat;
        }
      }
    }

    if (!isFinite(minLon)) {
      return { viewBox: '0 0 800 420', shapes: [] };
    }

    const width = 800;
    const latScale = 1.12;
    const lonSpan = maxLon - minLon || 1;
    const latSpan = (maxLat - minLat) * latScale || 1;
    const height = Math.round((latSpan / lonSpan) * width);
    const pad = 12;

    const project = ([lon, lat]: number[]) => {
      const x = pad + ((lon - minLon) / lonSpan) * (width - pad * 2);
      const y =
        pad + (((maxLat - lat) * latScale) / latSpan) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    };

    const shapes = features.map((f) => {
      const dzName = normalizeDzongkhag(f.properties.shapeName);
      const polygons =
        f.geometry.type === 'Polygon'
          ? [f.geometry.coordinates as number[][][]]
          : (f.geometry.coordinates as number[][][][]);

      const d = polygons
        .map((poly) =>
          poly
            .map(
              (ring) =>
                'M ' + ring.map((pt) => project(pt)).join(' L ') + ' Z'
            )
            .join(' ')
        )
        .join(' ');

      let sumX = 0;
      let sumY = 0;
      let count = 0;
      const outer = polygons[0]?.[0] || [];
      for (const [lon, lat] of outer) {
        sumX += pad + ((lon - minLon) / lonSpan) * (width - pad * 2);
        sumY +=
          pad + (((maxLat - lat) * latScale) / latSpan) * (height - pad * 2);
        count++;
      }

      return {
        dzongkhag: dzName,
        d,
        cx: count ? sumX / count : width / 2,
        cy: count ? sumY / count : height / 2,
      };
    });

    return { viewBox: `0 0 ${width} ${height}`, shapes };
  }, [features]);
}

function TheatreDetailCard({ theatre }: { theatre: PublicTheatre }) {
  const statusOrder: Record<ScreeningStatus, number> = {
    now_showing: 1,
    next_change: 2,
    coming_soon: 3,
  };

  const screenings = [...(theatre.theatre_screenings || [])].sort(
    (a, b) => statusOrder[a.status] - statusOrder[b.status]
  );

  const locationLabel =
    theatre.region_type === 'bhutan'
      ? [
          theatre.dzongkhag,
          theatre.location_name
            ? `${theatre.location_name} (${theatre.location_type})`
            : null,
        ]
          .filter(Boolean)
          .join(' • ')
      : [theatre.abroad_country, theatre.city_town].filter(Boolean).join(' • ');

  return (
    <article
      id={`theatre-${theatre.id}`}
      className="scroll-mt-24 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs"
    >
      <div className="border-b border-zinc-100 bg-[#2C1A12] px-3.5 py-2.5 text-white sm:px-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-[10px] font-bold uppercase tracking-wider text-amber-300">
              {locationLabel}
              {(theatre.address || theatre.ticket_info) && (
                <span className="font-normal normal-case text-amber-100/80">
                  {' '}
                  • {[theatre.address, theatre.ticket_info].filter(Boolean).join(' • ')}
                </span>
              )}
            </p>
            <h3 className="truncate font-[family-name:var(--font-oswald)] text-base font-bold uppercase leading-tight tracking-tight sm:text-lg">
              {theatre.name}
            </h3>
          </div>

          <a
            href={buildWhatsAppHref(
              theatre.whatsapp_number,
              theatre.name,
              screenings[0]?.films?.title || 'a screening',
              screenings[0]?.screening_dates || 'upcoming show'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-emerald-500"
          >
            <span>WhatsApp</span>
            <span className="hidden sm:inline">Box Office</span>
          </a>
        </div>
      </div>

      {screenings.length === 0 ? (
        <div className="px-3.5 py-3 text-xs text-zinc-500 sm:px-4">
          Showtimes will be updated soon. Tap WhatsApp for inquiries.
        </div>
      ) : (
        <div
          className={
            screenings.length > 1
              ? 'grid divide-y divide-zinc-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0'
              : 'divide-y divide-zinc-100'
          }
        >
          {screenings.map((s) => {
            const film = s.films;
            const badge = STATUS_BADGES[s.status];

            return (
              <div
                key={s.id}
                className="flex items-start gap-3 p-3 sm:p-3.5"
              >
                <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-[#F3F4F7] sm:h-28 sm:w-20">
                  {film?.poster_url ? (
                    <Image
                      src={film.poster_url}
                      alt={film.title}
                      fill
                      sizes="(max-width: 640px) 64px, 80px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-1 text-center font-[family-name:var(--font-oswald)] text-[10px] font-bold uppercase text-zinc-500">
                      {film?.title || 'Poster'}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                    {film?.release_year && (
                      <span className="truncate text-[11px] font-semibold text-zinc-500">
                        {film.release_year}
                        {film.language ? ` • ${film.language}` : ''}
                      </span>
                    )}
                  </div>

                  <div>
                    {film?.slug ? (
                      <Link
                        href={`/films/${film.slug}`}
                        className="line-clamp-1 font-[family-name:var(--font-oswald)] text-base font-bold uppercase leading-snug text-[#2C1A12] transition hover:text-[#B45309]"
                      >
                        {film.title}
                      </Link>
                    ) : (
                      <h4 className="line-clamp-1 font-[family-name:var(--font-oswald)] text-base font-bold uppercase leading-snug text-[#2C1A12]">
                        {film?.title || 'Untitled Film'}
                      </h4>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[11px] text-zinc-600">
                    <span>
                      Dates: <strong className="text-zinc-900">{s.screening_dates}</strong>
                    </span>
                    {s.ticket_price && (
                      <span>
                        Tickets: <strong className="text-zinc-900">{s.ticket_price}</strong>
                      </span>
                    )}
                  </div>

                  {s.showtimes && s.showtimes.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-1 pt-0.5">
                      {s.showtimes.map((time) => (
                        <a
                          key={time}
                          href={buildWhatsAppHref(
                            theatre.whatsapp_number,
                            theatre.name,
                            film?.title || 'Film',
                            s.screening_dates,
                            time
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded border border-emerald-600/30 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-900 transition hover:bg-emerald-600 hover:text-white"
                        >
                          <span>{time}</span>
                          <span className="text-[9px] opacity-80">• Book</span>
                        </a>
                      ))}
                    </div>
                  ) : (
                    <div className="pt-0.5">
                      <a
                        href={buildWhatsAppHref(
                          theatre.whatsapp_number,
                          theatre.name,
                          film?.title || 'Film',
                          s.screening_dates
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-emerald-700"
                      >
                        <span>Book on WhatsApp</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </article>
  );

}
export function BhutanTheatresClient({
  theatres,
  features,
}: BhutanTheatresClientProps) {
  const bhutanTheatres = useMemo(
    () => theatres.filter((t) => t.region_type === 'bhutan'),
    [theatres]
  );
  const abroadTheatres = useMemo(
    () => theatres.filter((t) => t.region_type === 'abroad'),
    [theatres]
  );

  const initialDzongkhag = useMemo(() => {
    const withHalls = bhutanTheatres.find((t) => t.dzongkhag)?.dzongkhag;
    return withHalls || 'Thimphu';
  }, [bhutanTheatres]);

  const [viewMode, setViewMode] = useState<'bhutan' | 'abroad'>('bhutan');
  const [selectedDzongkhag, setSelectedDzongkhag] =
    useState<string>(initialDzongkhag);
  const [hoveredDzongkhag, setHoveredDzongkhag] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<
    AbroadCountry | 'ALL'
  >('ALL');

  const searchParams = useSearchParams();
  const targetTheatreId = searchParams.get('theatre');

  useEffect(() => {
    if (!targetTheatreId) return;
    const match = theatres.find((t) => t.id === targetTheatreId);
    if (!match) return;

    if (match.region_type === 'abroad') {
      setViewMode('abroad');
      if (match.abroad_country) {
        setSelectedCountry(match.abroad_country);
      }
    } else {
      setViewMode('bhutan');
      if (match.dzongkhag) {
        setSelectedDzongkhag(normalizeDzongkhag(match.dzongkhag));
      }
    }

    const timer = setTimeout(() => {
      document
        .getElementById(`theatre-${match.id}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);

    return () => clearTimeout(timer);
  }, [targetTheatreId, theatres]);

  const { viewBox, shapes } = useBhutanSvgPolygons(features);

  const countByDzongkhag = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of bhutanTheatres) {
      if (t.dzongkhag) {
        map[t.dzongkhag] = (map[t.dzongkhag] || 0) + 1;
      }
    }
    return map;
  }, [bhutanTheatres]);

  const activeBhutanTheatres = useMemo(() => {
    return bhutanTheatres.filter((t) => t.dzongkhag === selectedDzongkhag);
  }, [bhutanTheatres, selectedDzongkhag]);

  const activeAbroadTheatres = useMemo(() => {
    if (selectedCountry === 'ALL') return abroadTheatres;
    return abroadTheatres.filter((t) => t.abroad_country === selectedCountry);
  }, [abroadTheatres, selectedCountry]);

  return (
    <div className="space-y-8">
      {/* Top View Switcher: Bhutan Interactive Map vs. Abroad Screenings */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setViewMode('bhutan')}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition sm:text-sm ${
              viewMode === 'bhutan'
                ? 'bg-[#2C1A12] text-white'
                : 'bg-[#F3F4F7] text-zinc-700 hover:bg-[#EEF6FF] hover:text-[#2C1A12]'
            }`}
          >
            Theatres Across Bhutan ({bhutanTheatres.length})
          </button>

          <button
            type="button"
            onClick={() => setViewMode('abroad')}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition sm:text-sm ${
              viewMode === 'abroad'
                ? 'bg-[#B45309] text-white'
                : 'bg-[#F3F4F7] text-zinc-700 hover:bg-[#EEF6FF] hover:text-[#2C1A12]'
            }`}
          >
            Abroad Screenings • NY / Australia / Canada ({abroadTheatres.length})
          </button>
        </div>

        {viewMode === 'bhutan' && (
          <div className="flex items-center gap-2">
            <label
              htmlFor="dzongkhag-jump"
              className="text-xs font-semibold text-zinc-500"
            >
              Dzongkhag:
            </label>
            <select
              id="dzongkhag-jump"
              value={selectedDzongkhag}
              onChange={(e) => setSelectedDzongkhag(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-bold text-[#2C1A12]"
            >
              {shapes
                .map((s) => s.dzongkhag)
                .sort()
                .map((dz) => (
                  <option key={dz} value={dz}>
                    {dz} {countByDzongkhag[dz] ? `(${countByDzongkhag[dz]})` : ''}
                  </option>
                ))}
            </select>
          </div>
        )}
      </div>

      {/* Mobile & Desktop Quick-Tap Pills for Active Dzongkhags */}
      {viewMode === 'bhutan' && Object.keys(countByDzongkhag).length > 0 && (
        <div className="-mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            Active Halls:
          </span>
          {Object.keys(countByDzongkhag)
            .sort()
            .map((dz) => {
              const active = selectedDzongkhag === dz;
              return (
                <button
                  key={dz}
                  type="button"
                  onClick={() => setSelectedDzongkhag(dz)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    active
                      ? 'bg-[#D97706] text-white shadow-2xs'
                      : 'border border-zinc-200 bg-white text-[#2C1A12] hover:border-[#B45309] hover:text-[#B45309]'
                  }`}
                >
                  {dz} ({countByDzongkhag[dz]})
                </button>
              );
            })}
        </div>
      )}

      {viewMode === 'bhutan' ? (
        <div className="grid min-w-0 items-start gap-5 lg:grid-cols-12 lg:gap-6">
          {/* Interactive Bhutan Dzongkhag SVG Map (Second on mobile, Left on desktop) */}
          <div className="order-2 min-w-0 overflow-hidden rounded-2xl border border-zinc-200 bg-white p-3 shadow-xs sm:p-5 lg:sticky lg:top-24 lg:order-1 lg:col-span-6">
         <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-[family-name:var(--font-oswald)] text-lg font-bold uppercase text-[#2C1A12]">
                  Click a Dzongkhag on the Map
                </h2>
                <p className="text-xs text-zinc-500">
                  Highlighted districts have active cinema halls or screening venues.
                </p>
              </div>
              {hoveredDzongkhag && (
                <span className="rounded-md bg-[#EEF6FF] px-2.5 py-1 text-xs font-bold text-[#2C1A12]">
                  {hoveredDzongkhag} (
                  {countByDzongkhag[hoveredDzongkhag] || 0})
                </span>
              )}
            </div>

            <div className="relative w-full overflow-hidden rounded-xl border border-zinc-100 bg-[#F9FBFC] p-1.5 sm:p-2">
              <svg
                viewBox={viewBox}
                preserveAspectRatio="xMidYMid meet"
                role="img"
                aria-label="Interactive map of Bhutan's 20 Dzongkhags showing cinema hall locations"
                className="block h-auto w-full max-w-full select-none"
              >
                {shapes.map((shape) => {
                  const count = countByDzongkhag[shape.dzongkhag] || 0;
                  const isSelected = selectedDzongkhag === shape.dzongkhag;
                  const fill = isSelected
                    ? '#2C1A12'
                    : count > 0
                    ? '#D97706'
                    : '#E4E4E7';

                  return (
                    <g
                      key={shape.dzongkhag}
                      onClick={() => setSelectedDzongkhag(shape.dzongkhag)}
                      onMouseEnter={() => setHoveredDzongkhag(shape.dzongkhag)}
                      onMouseLeave={() => setHoveredDzongkhag(null)}
                      className="cursor-pointer transition-opacity hover:opacity-90"
                    >
                      <path
                        d={shape.d}
                        fill={fill}
                        stroke="#FFFFFF"
                        strokeWidth={1.4}
                      />
                      {count > 0 && (
                        <g transform={`translate(${shape.cx}, ${shape.cy})`}>
                          <circle
                            r={9}
                            fill={isSelected ? '#F59E0B' : '#2C1A12'}
                            stroke="#FFFFFF"
                            strokeWidth={1.5}
                          />
                          <text
                            textAnchor="middle"
                            dy="3.5"
                            fill="#FFFFFF"
                            fontSize="9"
                            fontWeight="700"
                          >
                            {count}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Map Legend */}
            <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] font-semibold text-zinc-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-xs bg-[#2C1A12]" /> Selected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-xs bg-[#D97706]" /> Active Cinema Hall
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-xs bg-[#E4E4E7]" /> No Listed Hall
              </span>
            </div>
          </div>

          {/* Selected Dzongkhag Theatres & Screenings Panel (First on mobile, Right on desktop) */}
          <div className="order-1 flex min-w-0 flex-col space-y-3 lg:order-2 lg:col-span-6">

            <div className="flex items-center justify-between gap-2">
              <h2 className="font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-[#2C1A12] sm:text-2xl">
                {selectedDzongkhag} Dzongkhag
              </h2>
              <span className="rounded-full bg-[#EEF6FF] px-2.5 py-0.5 text-xs font-bold text-[#2C1A12]">
                {activeBhutanTheatres.length}{' '}
                {activeBhutanTheatres.length === 1 ? 'Venue' : 'Venues'}
              </span>
            </div>

            {activeBhutanTheatres.length === 0 ? (
              <div className="rounded-xl border border-zinc-200 bg-white p-6 text-center">
                <p className="font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-[#2C1A12]">
                  No Permanent Cinema Hall Listed in {selectedDzongkhag}
                </p>
                <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
                  Select an amber-highlighted Dzongkhag on the map (such as Thimphu, Paro, Chukha, or Sarpang) or check the Abroad Screenings tab.
                </p>
              </div>
            ) : (
              <div className="space-y-3 lg:max-h-[440px] lg:overflow-y-auto lg:pr-1">
                {activeBhutanTheatres.map((theatre) => (
                  <TheatreDetailCard key={theatre.id} theatre={theatre} />
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Separate Abroad Screenings Section (New York, Australia, Canada) */
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-[#2C1A12]">
                International Diaspora Screenings
              </h2>
              <p className="text-sm text-zinc-600">
                Official Bhutanese film screenings in New York, Australia, and Canada.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCountry('ALL')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  selectedCountry === 'ALL'
                    ? 'bg-[#2C1A12] text-white'
                    : 'bg-[#F3F4F7] text-zinc-700 hover:bg-zinc-200'
                }`}
              >
                All ({abroadTheatres.length})
              </button>

              {ABROAD_COUNTRIES.map((country) => (
                <button
                  key={country}
                  type="button"
                  onClick={() => setSelectedCountry(country)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    selectedCountry === country
                      ? 'bg-[#B45309] text-white'
                      : 'bg-[#F3F4F7] text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  {country}
                </button>
              ))}
            </div>
          </div>

          {activeAbroadTheatres.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center">
              <p className="font-[family-name:var(--font-oswald)] text-lg font-bold uppercase text-[#2C1A12]">
                No Abroad Screenings Listed Yet
              </p>
              <p className="mt-1 text-sm text-zinc-500">
                International screening venues in New York, Australia, and Canada will appear here once scheduled by the Secretariat.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {activeAbroadTheatres.map((theatre) => (
                <TheatreDetailCard key={theatre.id} theatre={theatre} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
