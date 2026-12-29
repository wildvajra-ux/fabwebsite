'use client';

import BoxOfficeSlotsManager from '@/components/admin/BoxOfficeSlotsManager';
import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type RegionType = 'bhutan' | 'abroad';
type LocationCategory = 'Thromde' | 'Gewog' | 'Satellite Town';
type AbroadCountry = 'New York' | 'Australia' | 'Canada';
type ScreeningStatus = 'now_showing' | 'next_change' | 'coming_soon';

interface BhutanLocation {
  id: string;
  dzongkhag: string;
  region: string;
  location_type: LocationCategory;
  name: string;
}

interface FilmOption {
  id: string;
  title: string;
  release_year: number | null;
  poster_url: string | null;
}

interface ScreeningRow {
  id: string;
  theatre_id: string;
  film_id: string;
  status: ScreeningStatus;
  screening_dates: string;
  showtimes: string[];
  ticket_price: string | null;
  films?: FilmOption | null;
}

interface TheatreRow {
  id: string;
  name: string;
  region_type: RegionType;
  dzongkhag: string | null;
  location_type: LocationCategory | null;
  location_id: string | null;
  location_name: string | null;
  abroad_country: AbroadCountry | null;
  city_town: string | null;
  address: string | null;
  whatsapp_number: string;
  ticket_info: string | null;
  is_active: boolean;
  theatre_screenings?: ScreeningRow[];
}

interface SlotInput {
  filmId: string;
  dates: string;
  showtimes: string;
  price: string;
}

const ABROAD_COUNTRIES: AbroadCountry[] = ['New York', 'Australia', 'Canada'];

const SLOT_CONFIG: {
  key: ScreeningStatus;
  title: string;
  badgeClass: string;
}[] = [
  {
    key: 'now_showing',
    title: 'Now Showing',
    badgeClass: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200',
  },
  {
    key: 'next_change',
    title: 'Next Change',
    badgeClass: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
  },
  {
    key: 'coming_soon',
    title: 'Coming Soon',
    badgeClass: 'bg-sky-50 text-sky-800 ring-1 ring-sky-200',
  },
];

const EMPTY_SLOT: SlotInput = {
  filmId: '',
  dates: '',
  showtimes: '',
  price: '',
};

export default function AdminTheatresPage() {
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [locations, setLocations] = useState<BhutanLocation[]>([]);
  const [films, setFilms] = useState<FilmOption[]>([]);
  const [theatres, setTheatres] = useState<TheatreRow[]>([]);

  const [activeTab, setActiveTab] = useState<'bhutan' | 'abroad'>('bhutan');
  const [filterDzongkhag, setFilterDzongkhag] = useState<string>('ALL');

  const [editingTheatreId, setEditingTheatreId] = useState<string | null>(null);
  const [showTheatreForm, setShowTheatreForm] = useState(false);
  const [name, setName] = useState('');
  const [regionType, setRegionType] = useState<RegionType>('bhutan');
  const [dzongkhag, setDzongkhag] = useState('');
  const [locationType, setLocationType] =
    useState<LocationCategory>('Thromde');
  const [locationId, setLocationId] = useState('');
  const [abroadCountry, setAbroadCountry] =
    useState<AbroadCountry>('New York');
  const [cityTown, setCityTown] = useState('');
  const [address, setAddress] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [ticketInfo, setTicketInfo] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [slots, setSlots] = useState<Record<ScreeningStatus, SlotInput>>({
    now_showing: { ...EMPTY_SLOT },
    next_change: { ...EMPTY_SLOT },
    coming_soon: { ...EMPTY_SLOT },
  });

  async function loadAllData() {
    setLoading(true);
    setErrorMsg(null);

    const [locRes, filmRes, theatreRes] = await Promise.all([
      supabase
        .from('bhutan_locations')
        .select('id, dzongkhag, region, location_type, name')
        .order('dzongkhag', { ascending: true })
        .order('name', { ascending: true }),
      supabase
        .from('films')
        .select('id, title, release_year, poster_url')
        .order('release_year', { ascending: false })
        .order('title', { ascending: true }),
      supabase
        .from('theatres')
        .select(
          `
          *,
          theatre_screenings (
            id,
            theatre_id,
            film_id,
            status,
            screening_dates,
            showtimes,
            ticket_price,
            films ( id, title, release_year, poster_url )
          )
        `
        )
        .order('created_at', { ascending: false }),
    ]);

    if (locRes.error) setErrorMsg(locRes.error.message);
    if (filmRes.error) setErrorMsg(filmRes.error.message);
    if (theatreRes.error) setErrorMsg(theatreRes.error.message);

    setLocations((locRes.data as BhutanLocation[]) || []);
    setFilms((filmRes.data as FilmOption[]) || []);
    setTheatres((theatreRes.data as TheatreRow[]) || []);
    setLoading(false);
  }

  useEffect(() => {
    loadAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const dzongkhagsList = useMemo(() => {
    return Array.from(new Set(locations.map((l) => l.dzongkhag))).sort();
  }, [locations]);

  const availableCategories = useMemo(() => {
    if (!dzongkhag) return ['Gewog', 'Satellite Town'] as LocationCategory[];
    const types = new Set(
      locations
        .filter((l) => l.dzongkhag === dzongkhag)
        .map((l) => l.location_type)
    );
    return (
      ['Thromde', 'Gewog', 'Satellite Town'] as LocationCategory[]
    ).filter((t) => types.has(t));
  }, [locations, dzongkhag]);

  const filteredSubLocations = useMemo(() => {
    return locations.filter(
      (l) => l.dzongkhag === dzongkhag && l.location_type === locationType
    );
  }, [locations, dzongkhag, locationType]);

  function updateSlot(
    status: ScreeningStatus,
    field: keyof SlotInput,
    value: string
  ) {
    setSlots((prev) => ({
      ...prev,
      [status]: {
        ...prev[status],
        [field]: value,
      },
    }));
  }

  function openNewTheatreForm() {
    setEditingTheatreId(null);
    setName('');
    setRegionType(activeTab);
    const defaultDz = dzongkhagsList[0] || 'Thimphu';
    setDzongkhag(defaultDz);
    const hasThromde = locations.some(
      (l) => l.dzongkhag === defaultDz && l.location_type === 'Thromde'
    );
    setLocationType(hasThromde ? 'Thromde' : 'Gewog');
    setLocationId('');
    setAbroadCountry('New York');
    setCityTown('');
    setAddress('');
    setWhatsappNumber('');
    setTicketInfo('');
    setIsActive(true);
    setSlots({
      now_showing: { ...EMPTY_SLOT },
      next_change: { ...EMPTY_SLOT },
      coming_soon: { ...EMPTY_SLOT },
    });
    setShowTheatreForm(true);
    setErrorMsg(null);
    setSuccessMsg(null);
  }

  function openEditTheatreForm(t: TheatreRow) {
    setEditingTheatreId(t.id);
    setName(t.name);
    setRegionType(t.region_type);
    setDzongkhag(t.dzongkhag || dzongkhagsList[0] || 'Thimphu');
    setLocationType(t.location_type || 'Gewog');
    setLocationId(t.location_id || '');
    setAbroadCountry(t.abroad_country || 'New York');
    setCityTown(t.city_town || '');
    setAddress(t.address || '');
    setWhatsappNumber(t.whatsapp_number);
    setTicketInfo(t.ticket_info || '');
    setIsActive(t.is_active);

    const existing = t.theatre_screenings || [];
    const buildSlot = (st: ScreeningStatus): SlotInput => {
      const found = existing.find((s) => s.status === st);
      if (!found) return { ...EMPTY_SLOT };
      return {
        filmId: found.film_id,
        dates: found.screening_dates,
        showtimes: (found.showtimes || []).join(', '),
        price: found.ticket_price || '',
      };
    };

    setSlots({
      now_showing: buildSlot('now_showing'),
      next_change: buildSlot('next_change'),
      coming_soon: buildSlot('coming_soon'),
    });

    setShowTheatreForm(true);
    setErrorMsg(null);
    setSuccessMsg(null);
  }

  async function handleSaveTheatre(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanWhatsapp = whatsappNumber.replace(/[^\d]/g, '');
    if (!name.trim() || !cleanWhatsapp) {
      setErrorMsg(
        'Theatre name and WhatsApp number (with country code, e.g. 97517000000) are required.'
      );
      setSaving(false);
      return;
    }

    const selectedLoc = locations.find((l) => l.id === locationId);

    const theatrePayload: Record<string, unknown> =
      regionType === 'bhutan'
        ? {
            name: name.trim(),
            region_type: 'bhutan',
            dzongkhag,
            location_type: locationType,
            location_id: selectedLoc ? selectedLoc.id : null,
            location_name: selectedLoc ? selectedLoc.name : null,
            abroad_country: null,
            city_town: selectedLoc ? selectedLoc.name : dzongkhag,
            address: address.trim() || null,
            whatsapp_number: cleanWhatsapp,
            ticket_info: ticketInfo.trim() || null,
            is_active: isActive,
            updated_at: new Date().toISOString(),
          }
        : {
            name: name.trim(),
            region_type: 'abroad',
            dzongkhag: null,
            location_type: null,
            location_id: null,
            location_name: null,
            abroad_country: abroadCountry,
            city_town: cityTown.trim() || abroadCountry,
            address: address.trim() || null,
            whatsapp_number: cleanWhatsapp,
            ticket_info: ticketInfo.trim() || null,
            is_active: isActive,
            updated_at: new Date().toISOString(),
          };

    let targetTheatreId = editingTheatreId;

    if (editingTheatreId) {
      const { error } = await supabase
        .from('theatres')
        .update(theatrePayload)
        .eq('id', editingTheatreId);
      if (error) {
        setErrorMsg(error.message);
        setSaving(false);
        return;
      }
    } else {
      const { data, error } = await supabase
        .from('theatres')
        .insert(theatrePayload)
        .select('id')
        .single();
      if (error || !data) {
        setErrorMsg(error?.message || 'Could not create cinema hall.');
        setSaving(false);
        return;
      }
      targetTheatreId = data.id;
    }

    if (targetTheatreId) {
      await supabase
        .from('theatre_screenings')
        .delete()
        .eq('theatre_id', targetTheatreId);

      const newScreenings = SLOT_CONFIG.filter(
        (cfg) => slots[cfg.key].filmId
      ).map((cfg, idx) => {
        const s = slots[cfg.key];
        return {
          theatre_id: targetTheatreId,
          film_id: s.filmId,
          status: cfg.key,
          screening_dates: s.dates.trim() || 'TBA',
          showtimes: s.showtimes
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          ticket_price: s.price.trim() || null,
          sort_order: idx,
        };
      });

      if (newScreenings.length > 0) {
        const { error: scrErr } = await supabase
          .from('theatre_screenings')
          .insert(newScreenings);
        if (scrErr) {
          setErrorMsg(scrErr.message);
          setSaving(false);
          return;
        }
      }
    }

    setSuccessMsg(
      editingTheatreId
        ? 'Cinema hall & screenings updated.'
        : 'Cinema hall & screenings saved.'
    );
    setShowTheatreForm(false);
    setEditingTheatreId(null);
    setSaving(false);
    await loadAllData();
  }

  async function handleDeleteTheatre(t: TheatreRow) {
    if (!window.confirm(`Delete "${t.name}" and its schedule?`)) return;
    const { error } = await supabase.from('theatres').delete().eq('id', t.id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setSuccessMsg(`Deleted "${t.name}".`);
    await loadAllData();
  }

  const displayedTheatres = useMemo(() => {
    return theatres.filter((t) => {
      if (t.region_type !== activeTab) return false;
      if (
        activeTab === 'bhutan' &&
        filterDzongkhag !== 'ALL' &&
        t.dzongkhag !== filterDzongkhag
      ) {
        return false;
      }
      return true;
    });
  }, [theatres, activeTab, filterDzongkhag]);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-zinc-900">
            Theatres &amp; Screenings
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500">
            Add cinema halls across Bhutan’s 20 Dzongkhags &amp; Abroad (New York, Australia, Canada) with Now Showing, Next Change, Coming Soon, dates, showtimes, and WhatsApp booking.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewTheatreForm}
          className="rounded-lg bg-amber-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-amber-800"
        >
          + Add Cinema Hall
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          {successMsg}
        </div>
      )}
<BoxOfficeSlotsManager />
      {showTheatreForm && (
        <form
          onSubmit={handleSaveTheatre}
          className="space-y-6 rounded-xl border border-zinc-200 bg-white p-5 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <h2 className="text-sm font-bold text-zinc-900">
              {editingTheatreId ? 'Edit Cinema Hall & Schedule' : 'Add New Cinema Hall & Schedule'}
            </h2>
            <button
              type="button"
              onClick={() => setShowTheatreForm(false)}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-800"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <span className="block text-xs font-semibold text-zinc-700">
                Location Scope
              </span>
              <div className="mt-1.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setRegionType('bhutan')}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                    regionType === 'bhutan'
                      ? 'bg-amber-700 text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  Bhutan (20 Dzongkhags)
                </button>
                <button
                  type="button"
                  onClick={() => setRegionType('abroad')}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                    regionType === 'abroad'
                      ? 'bg-amber-700 text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  Abroad (New York / Australia / Canada)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Cinema Hall / Venue Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Trowa Theatre / Lugar Cinema"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                WhatsApp Booking Number (with country code) *
              </label>
              <input
                type="text"
                required
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="e.g. 97517000000 or 16465550199"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            {regionType === 'bhutan' ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Dzongkhag *
                  </label>
                  <select
                    value={dzongkhag}
                    onChange={(e) => {
                      const nextDz = e.target.value;
                      setDzongkhag(nextDz);
                      const hasThromde = locations.some(
                        (l) =>
                          l.dzongkhag === nextDz &&
                          l.location_type === 'Thromde'
                      );
                      setLocationType(hasThromde ? 'Thromde' : 'Gewog');
                      setLocationId('');
                    }}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
                  >
                    {dzongkhagsList.map((dz) => (
                      <option key={dz} value={dz}>
                        {dz}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Administrative Level (Thromde / Gewog / Satellite Town)
                  </label>
                  <select
                    value={locationType}
                    onChange={(e) => {
                      setLocationType(e.target.value as LocationCategory);
                      setLocationId('');
                    }}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
                  >
                    {availableCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-zinc-700">
                    Select {locationType} in {dzongkhag}
                  </label>
                  <select
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
                  >
                    <option value="">— Select {locationType} —</option>
                    {filteredSubLocations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Country / Region (Abroad) *
                  </label>
                  <select
                    value={abroadCountry}
                    onChange={(e) =>
                      setAbroadCountry(e.target.value as AbroadCountry)
                    }
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
                  >
                    {ABROAD_COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    City / Suburb *
                  </label>
                  <input
                    type="text"
                    required
                    value={cityTown}
                    onChange={(e) => setCityTown(e.target.value)}
                    placeholder="e.g. Queens, Perth, Canberra, Toronto"
                    className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Street Address / Landmark
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Norzin Lam, Below Clock Tower"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Default Ticket / Booking Note
              </label>
              <input
                type="text"
                value={ticketInfo}
                onChange={(e) => setTicketInfo(e.target.value)}
                placeholder="e.g. Nu. 300 Regular / Nu. 450 Balcony"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>
          </div>
          <div className="space-y-3 border-t border-zinc-200 pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
              Film Lineup, Screening Dates &amp; Showtimes (Fetched from BMDB Catalog)
            </h3>

            <div className="grid gap-4 lg:grid-cols-3">
              {SLOT_CONFIG.map((cfg) => {
                const slot = slots[cfg.key];
                return (
                  <div
                    key={cfg.key}
                    className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4"
                  >
                    <span
                      className={`inline-block rounded-md px-2.5 py-0.5 text-[11px] font-bold uppercase ${cfg.badgeClass}`}
                    >
                      {cfg.title}
                    </span>

                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-700">
                        Select Film
                      </label>
                      <select
                        value={slot.filmId}
                        onChange={(e) =>
                          updateSlot(cfg.key, 'filmId', e.target.value)
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs"
                      >
                        <option value="">— None / Not Scheduled —</option>
                        {films.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.title}
                            {f.release_year ? ` (${f.release_year})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-700">
                        Screening Dates
                      </label>
                      <input
                        type="text"
                        value={slot.dates}
                        onChange={(e) =>
                          updateSlot(cfg.key, 'dates', e.target.value)
                        }
                        placeholder="e.g. Dec 29 – Jan 5"
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-700">
                        Showtimes (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={slot.showtimes}
                        onChange={(e) =>
                          updateSlot(cfg.key, 'showtimes', e.target.value)
                        }
                        placeholder="e.g. 2:00 PM, 5:30 PM, 8:30 PM"
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-700">
                        Ticket Price (optional)
                      </label>
                      <input
                        type="text"
                        value={slot.price}
                        onChange={(e) =>
                          updateSlot(cfg.key, 'price', e.target.value)
                        }
                        placeholder="e.g. Nu. 300"
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-zinc-100 pt-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded border-zinc-300 text-amber-700"
              />
              Visible on Public Website
            </label>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-amber-700 px-5 py-2 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-50"
            >
              {saving
                ? 'Saving...'
                : editingTheatreId
                ? 'Update Cinema Hall'
                : 'Save Cinema Hall'}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('bhutan')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === 'bhutan'
                ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
                : 'text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            Bhutan Cinema Halls (
            {theatres.filter((t) => t.region_type === 'bhutan').length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('abroad')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === 'abroad'
                ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
                : 'text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            Abroad Venues (
            {theatres.filter((t) => t.region_type === 'abroad').length})
          </button>
        </div>

        {activeTab === 'bhutan' && (
          <select
            value={filterDzongkhag}
            onChange={(e) => setFilterDzongkhag(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700"
          >
            <option value="ALL">All 20 Dzongkhags</option>
            {dzongkhagsList.map((dz) => (
              <option key={dz} value={dz}>
                {dz}
              </option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-xs text-zinc-500">
          Loading cinema halls...
        </div>
      ) : displayedTheatres.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-xs text-zinc-500">
          No cinema halls added here yet. Click{' '}
          <strong className="text-zinc-800">+ Add Cinema Hall</strong> above.
        </div>
      ) : (
        <div className="space-y-3">
          {displayedTheatres.map((theatre) => {
            const screenings = theatre.theatre_screenings || [];
            return (
              <div
                key={theatre.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs sm:p-5"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-zinc-900">
                      {theatre.name}
                    </h3>
                    <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                      {theatre.region_type === 'bhutan'
                        ? `${theatre.dzongkhag}${
                            theatre.location_name
                              ? ` • ${theatre.location_name} (${theatre.location_type})`
                              : ''
                          }`
                        : `${theatre.abroad_country} • ${theatre.city_town}`}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-500">
                    WhatsApp: <strong>+{theatre.whatsapp_number}</strong>
                    {theatre.address ? ` • ${theatre.address}` : ''}
                    {theatre.ticket_info ? ` • ${theatre.ticket_info}` : ''}
                  </p>

                  {screenings.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {screenings.map((s) => {
                        const meta = SLOT_CONFIG.find(
                          (c) => c.key === s.status
                        );
                        return (
                          <span
                            key={s.id}
                            className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                              meta?.badgeClass || ''
                            }`}
                          >
                            {meta?.title}: <strong>{s.films?.title}</strong> (
                            {s.screening_dates}
                            {s.showtimes?.length
                              ? ` • ${s.showtimes.join(', ')}`
                              : ''}
                            )
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditTheatreForm(theatre)}
                    className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                  >
                    Edit Hall &amp; Shows
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTheatre(theatre)}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
