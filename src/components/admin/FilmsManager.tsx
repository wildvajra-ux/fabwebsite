'use client';

import { useState, useMemo, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { FileUploadField } from '@/components/admin/FileUploadField';
import { saveFilmAction, deleteFilmAction } from '@/app/admin/films/actions';

const GENRE_OPTIONS = [
  'Drama', 'Horror', 'Thriller', 'Comedy', 'Romance',
  'Action', 'Historical', 'Musical', 'Documentary', 'Short Film',
];

const STATUS_OPTIONS = [
  { value: 'now_showing', label: 'Now Showing' },
  { value: 'new_releases', label: 'New Release' },
  { value: 'coming_soon', label: 'Coming Soon' },
  { value: 'short_and_documentaries', label: 'Short & Documentary' },
  { value: 'archive', label: 'Archive (1989+)' },
];

export interface FilmRecord {
  id: string;
  title: string;
  release_year: number;
  genres: string[];
  language: string;
  release_status: string;
  is_featured?: boolean | null;
  synopsis: string | null;
  poster_url: string | null;
  youtube_trailer_url: string | null;
  production_company_id: string | null;
  production_companies: { company_name: string } | null;
  film_credits: { professional_id: string; credit_role: string; character_name: string | null }[];
}


interface Props {
  initialFilms: FilmRecord[];
  companies: { id: string; company_name: string }[];
  professionals: { id: string; display_name: string; professional_category: string | null }[];
  designations: { id: string; designation: string }[];
}

export function FilmsManager({ initialFilms, companies, professionals, designations }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [genreFilter, setGenreFilter] = useState('');

  // Form fields
  const [title, setTitle] = useState('');
  const [releaseYear, setReleaseYear] = useState(new Date().getFullYear());
  const [genres, setGenres] = useState<string[]>(['Drama']);
  const [language, setLanguage] = useState('Dzongkha');
  const [releaseStatus, setReleaseStatus] = useState('now_showing');
  const [isFeatured, setIsFeatured] = useState(false);
  const [companyId, setCompanyId] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [trailerUrl, setTrailerUrl] = useState('');
  const [credits, setCredits] = useState<
    { professional_id: string; credit_role: string; character_name: string }[]
  >([]);
  const [errorMsg, setErrorMsg] = useState('');

  // Dynamic years from 1989 up to max year in DB (or current year + 2)
  const availableYears = useMemo(() => {
    const maxDbYear = initialFilms.reduce((max, f) => Math.max(max, f.release_year), new Date().getFullYear());
    const years: number[] = [];
    for (let y = maxDbYear; y >= 1989; y--) years.push(y);
    return years;
  }, [initialFilms]);

  const filteredFilms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialFilms.filter((f) => {
      if (yearFilter && String(f.release_year) !== yearFilter) return false;
      if (genreFilter && !f.genres?.includes(genreFilter)) return false;
      if (q && !f.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [initialFilms, search, yearFilter, genreFilter]);

  function openNewForm() {
    setEditingId(null);
    setTitle('');
    setReleaseYear(new Date().getFullYear());
    setGenres(['Drama']);
    setLanguage('Dzongkha');
    setReleaseStatus('now_showing');
    setIsFeatured(false);
    setCompanyId('');
    setSynopsis('');
    setPosterUrl('');
    setTrailerUrl('');
    setCredits([]);
    setErrorMsg('');
    setShowForm(true);
  }

  function openEditForm(f: FilmRecord) {
    setEditingId(f.id);
    setTitle(f.title);
    setReleaseYear(f.release_year);
    setGenres(f.genres?.length ? f.genres : ['Drama']);
    setLanguage(f.language || 'Dzongkha');
    setReleaseStatus(f.release_status || 'archive');
    setIsFeatured(Boolean(f.is_featured));
    setCompanyId(f.production_company_id || '');
    setSynopsis(f.synopsis || '');
    setPosterUrl(f.poster_url || '');
    setTrailerUrl(f.youtube_trailer_url || '');
    setCredits(
      (f.film_credits || []).map((c) => ({
        professional_id: c.professional_id,
        credit_role: c.credit_role,
        character_name: c.character_name || '',
      }))
    );
    setErrorMsg('');
    setShowForm(true);
  }

  function toggleGenre(g: string) {
    setGenres((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  }

  function addCreditRow() {
    if (!professionals.length) return;
    setCredits((prev) => [
      ...prev,
      {
        professional_id: professionals[0].id,
        credit_role: designations[0]?.designation || 'Director',
        character_name: '',
      },
    ]);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    startTransition(async () => {
      const res = await saveFilmAction(
        {
          title,
          release_year: Number(releaseYear),
          genres,
          language,
          release_status: releaseStatus,
          is_featured: isFeatured,
          synopsis,
          poster_url: posterUrl,
          youtube_trailer_url: trailerUrl,
          production_company_id: companyId || null,
          credits,
        },
        editingId || undefined
      );
      if (res.error) {
        setErrorMsg(res.error);
        return;
      }
      setShowForm(false);
      router.refresh();
    });
  }

  function handleDelete(id: string, filmTitle: string) {
    if (!window.confirm(`Delete film "${filmTitle}"?`)) return;
    startTransition(async () => {
      await deleteFilmAction(id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-zinc-200 bg-white p-3">
        <div className="flex flex-1 flex-wrap gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search film title..."
            className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-xs sm:w-56"
          />
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="">All Years (1989+)</option>
            {availableYears.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <select
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="">All Genres</option>
            {GENRE_OPTIONS.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="rounded-xl bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800"
        >
          + Add Film
        </button>
      </div>
      {showForm && (
        <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-900">
              {editingId ? `Edit Film: ${title}` : 'Add New Bhutanese Film'}
            </h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-xs text-zinc-500 hover:text-zinc-900">
              Cancel ✕
            </button>
          </div>

          {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-zinc-700">Film Title *</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Release Year (1989+) *</label>
              <input type="number" min={1989} max={2100} required value={releaseYear}
                onChange={(e) => setReleaseYear(Number(e.target.value))}
                className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Status</label>
              <select value={releaseStatus} onChange={(e) => setReleaseStatus(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm">
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Language</label>
              <select value={language} onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm">
                <option value="Dzongkha">Dzongkha</option>
                <option value="Sharchopkha">Sharchopkha</option>
                <option value="Lhotshamkha">Lhotshamkha</option>
                <option value="English">English</option>
                <option value="Multilingual">Multilingual</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Production House</label>
              <select value={companyId} onChange={(e) => setCompanyId(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm">
                <option value="">None / Independent</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.company_name}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-zinc-700">YouTube Trailer URL</label>
              <input type="url" value={trailerUrl} onChange={(e) => setTrailerUrl(e.target.value)}
                placeholder="https://youtu.be..." className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-sm" />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">Genres</label>
            <div className="flex flex-wrap gap-1.5">
              {GENRE_OPTIONS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGenre(g)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    genres.includes(g)
                      ? 'bg-amber-700 text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Synopsis</label>
              <textarea rows={3} value={synopsis} onChange={(e) => setSynopsis(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-sm" />
            </div>
            <FileUploadField label="Film Poster Upload" folder="posters" accept="image/*"
              value={posterUrl} onUploaded={setPosterUrl} hint="Vertical poster JPG/PNG" />
          </div>
          <div className="space-y-2 border-t border-zinc-100 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-800">Cast & Crew Credits</span>
              <button type="button" onClick={addCreditRow}
                className="rounded-lg bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-700">
                + Add Credit
              </button>
            </div>
            {credits.map((c, i) => (
              <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                <select value={c.professional_id}
                  onChange={(e) => setCredits((prev) => prev.map((row, idx) => idx === i ? { ...row, professional_id: e.target.value } : row))}
                  className="rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-xs">
                  {professionals.map((p) => (
                    <option key={p.id} value={p.id}>{p.display_name}</option>
                  ))}
                </select>
                <select value={c.credit_role}
                  onChange={(e) => setCredits((prev) => prev.map((row, idx) => idx === i ? { ...row, credit_role: e.target.value } : row))}
                  className="rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-xs">
                  {designations.map((d) => (
                    <option key={d.id} value={d.designation}>{d.designation}</option>
                  ))}
                </select>
                <input type="text" placeholder="Character (if actor)" value={c.character_name}
                  onChange={(e) => setCredits((prev) => prev.map((row, idx) => idx === i ? { ...row, character_name: e.target.value } : row))}
                  className="rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs" />
                <button type="button" onClick={() => setCredits((prev) => prev.filter((_, idx) => idx !== i))}
                  className="text-left text-xs font-semibold text-red-600 sm:text-right">
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-zinc-800">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 text-amber-700 focus:ring-amber-600"
              />
              <span>★ Feature on Homepage (Featured Bhutanese Films)</span>
            </label>

            <button type="submit" disabled={isPending}
              className="rounded-xl bg-amber-700 px-5 py-2 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-50">
              {isPending ? 'Saving...' : editingId ? 'Update Film' : 'Save Film'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredFilms.map((f) => (
          <div key={f.id} className="flex gap-3 rounded-xl border border-zinc-200 bg-white p-3 shadow-2xs">
            {f.poster_url ? (
              <img src={f.poster_url} alt={f.title} className="h-24 w-16 shrink-0 rounded-lg object-cover" />
            ) : (
              <div className="flex h-24 w-16 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-[10px] font-bold text-zinc-400">
                NO POSTER
              </div>
            )}
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-amber-50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-amber-900">
                      {f.release_year}
                    </span>
                    {f.is_featured && (
                      <span className="rounded bg-amber-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        ★ Featured
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] uppercase text-zinc-400">{f.language}</span>
                </div>
                <h4 className="mt-1 line-clamp-1 text-sm font-bold text-zinc-900">{f.title}</h4>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  {f.genres?.join(', ') || 'Uncategorized'}
                </p>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-zinc-100 pt-1.5 text-xs">
                <span className="text-[11px] text-zinc-400">{f.film_credits?.length || 0} credits</span>
                <div className="space-x-2.5">
                  <button type="button" onClick={() => openEditForm(f)} className="font-semibold text-amber-800">
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(f.id, f.title)} className="font-semibold text-red-600">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredFilms.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-xs text-zinc-500">
          No films found for this filter. Click <strong>+ Add Film</strong> to create one.
        </div>
      )}
    </div>
  );
}
