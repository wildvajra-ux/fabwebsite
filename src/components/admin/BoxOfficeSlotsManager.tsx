'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type SlotKey =
  | 'thimphu'
  | 'paro'
  | 'bhutan_abroad'
  | 'next_change'
  | 'new_releases';

interface SlotFormRow {
  slot_key: SlotKey;
  slot_label: string;
  theatre_id: string;
  film_id: string;
  custom_dates: string;
  custom_showtimes: string;
}

interface TheatreOption {
  id: string;
  name: string;
  dzongkhag: string | null;
  abroad_country: string | null;
  region_type: 'bhutan' | 'abroad';
}

interface FilmOption {
  id: string;
  title: string;
  release_year: number | null;
}

const DEFAULT_SLOTS: SlotFormRow[] = [
  {
    slot_key: 'thimphu',
    slot_label: 'Card 1 • Now Showing: Thimphu',
    theatre_id: '',
    film_id: '',
    custom_dates: '',
    custom_showtimes: '',
  },
  {
    slot_key: 'paro',
    slot_label: 'Card 2 • Now Showing: Paro',
    theatre_id: '',
    film_id: '',
    custom_dates: '',
    custom_showtimes: '',
  },
  {
    slot_key: 'bhutan_abroad',
    slot_label: 'Card 3 • Across Bhutan & Abroad',
    theatre_id: '',
    film_id: '',
    custom_dates: '',
    custom_showtimes: '',
  },
  {
    slot_key: 'next_change',
    slot_label: 'Card 4 • Next Change (Weekly)',
    theatre_id: '',
    film_id: '',
    custom_dates: '',
    custom_showtimes: '',
  },
  {
    slot_key: 'new_releases',
    slot_label: 'Card 5 • New Releases',
    theatre_id: '',
    film_id: '',
    custom_dates: '',
    custom_showtimes: '',
  },
];

export default function BoxOfficeSlotsManager() {
  const supabase = useMemo(() => createClient(), []);

  const [rows, setRows] = useState<SlotFormRow[]>(DEFAULT_SLOTS);
  const [theatres, setTheatres] = useState<TheatreOption[]>([]);
  const [films, setFilms] = useState<FilmOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<SlotKey | null>(null);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [slotsRes, tRes, fRes] = await Promise.all([
        supabase.from('box_office_featured_slots').select('*'),
        supabase
          .from('theatres')
          .select('id, name, dzongkhag, abroad_country, region_type')
          .eq('is_active', true)
          .order('name', { ascending: true }),
        supabase
          .from('films')
          .select('id, title, release_year')
          .order('release_year', { ascending: false, nullsFirst: false })
          .order('title', { ascending: true }),
      ]);

      if (!tRes.error && tRes.data) setTheatres(tRes.data as TheatreOption[]);
      if (!fRes.error && fRes.data) setFilms(fRes.data as FilmOption[]);

      if (!slotsRes.error && slotsRes.data) {
        const merged = DEFAULT_SLOTS.map((def) => {
          const found = slotsRes.data.find(
            (r: Record<string, unknown>) => r.slot_key === def.slot_key
          );
          if (!found) return def;
          return {
            slot_key: def.slot_key,
            slot_label: def.slot_label,
            theatre_id: (found.theatre_id as string) || '',
            film_id: (found.film_id as string) || '',
            custom_dates: (found.custom_dates as string) || '',
            custom_showtimes: (found.custom_showtimes as string) || '',
          };
        });
        setRows(merged);
      }

      setLoading(false);
    }
    load();
  }, [supabase]);

  function updateField(
    key: SlotKey,
    field: keyof SlotFormRow,
    value: string
  ) {
    setRows((prev) =>
      prev.map((r) => (r.slot_key === key ? { ...r, [field]: value } : r))
    );
  }

  async function saveSlot(row: SlotFormRow) {
    setSavingKey(row.slot_key);
    setMsg(null);

    const { error } = await supabase.from('box_office_featured_slots').upsert(
      {
        slot_key: row.slot_key,
        slot_label: row.slot_label,
        theatre_id: row.theatre_id || null,
        film_id: row.film_id || null,
        custom_dates: row.custom_dates.trim() || null,
        custom_showtimes: row.custom_showtimes.trim() || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'slot_key' }
    );

    if (error) {
      setMsg({ type: 'err', text: error.message });
    } else {
      setMsg({
        type: 'ok',
        text: 'Saved "' + row.slot_label + '" for homepage.',
      });
    }
    setSavingKey(null);
  }
  return (
    <div className="mb-8 rounded-2xl border border-amber-200/80 bg-amber-50/40 p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/60 pb-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-800">
            Homepage Box Office Spotlight • 5 Fixed Cards
          </p>
          <h2 className="text-base font-bold text-zinc-900">
            Pin Featured Film &amp; Venue for Each Homepage Card
          </h2>
          <p className="text-xs text-zinc-600">
            Choose which movie and theatre appears in each of the 5 homepage cards. Leave a slot blank to auto-fill from active screenings.
          </p>
        </div>
      </div>

      {msg && (
        <div
          className={`mb-4 rounded-xl px-4 py-2.5 text-xs font-medium ${
            msg.type === 'ok'
              ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {msg.text}
        </div>
      )}

      {loading ? (
        <div className="py-6 text-center text-xs text-zinc-500">
          Loading homepage box office slots...
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <div
              key={row.slot_key}
              className="grid items-end gap-3 rounded-xl border border-zinc-200/90 bg-white p-3.5 shadow-2xs sm:grid-cols-12"
            >
              {/* Slot Label */}
              <div className="sm:col-span-3">
                <span className="inline-block rounded-md bg-[#2C1A12] px-2.5 py-1 text-[11px] font-bold text-amber-300">
                  {row.slot_label}
                </span>
              </div>

              {/* Select Theatre */}
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold text-zinc-600">
                  Theatre / Venue
                </label>
                <select
                  value={row.theatre_id}
                  onChange={(e) =>
                    updateField(row.slot_key, 'theatre_id', e.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-amber-600 focus:outline-none"
                >
                  <option value="">— Auto-select from schedule —</option>
                  {theatres.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} (
                      {t.region_type === 'bhutan'
                        ? t.dzongkhag
                        : t.abroad_country}
                      )
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Film */}
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold text-zinc-600">
                  Featured Film
                </label>
                <select
                  value={row.film_id}
                  onChange={(e) =>
                    updateField(row.slot_key, 'film_id', e.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-amber-600 focus:outline-none"
                >
                  <option value="">— Auto-select from schedule —</option>
                  {films.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.title}
                      {f.release_year ? ' (' + f.release_year + ')' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Optional Custom Dates / Showtimes */}
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-zinc-600">
                  Showtimes (optional)
                </label>
                <input
                  type="text"
                  value={row.custom_showtimes}
                  onChange={(e) =>
                    updateField(
                      row.slot_key,
                      'custom_showtimes',
                      e.target.value
                    )
                  }
                  placeholder="e.g., 2:00 PM • 6:00 PM"
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs text-zinc-900 focus:border-amber-600 focus:outline-none"
                />
              </div>

              {/* Save Button */}
              <div className="sm:col-span-1">
                <button
                  type="button"
                  disabled={savingKey === row.slot_key}
                  onClick={() => saveSlot(row)}
                  className="w-full rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-800 disabled:opacity-50"
                >
                  {savingKey === row.slot_key ? '...' : 'Save'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
