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
  additional_posters?: string[] | null;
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
  const [poster2Url, setPoster2Url] = useState('');
  const [poster3Url, setPoster3Url] = useState('');
  const [trailerUrl, setTrailerUrl] = useState('');
  const [credits, setCredits] = useState<
    { professional_id: string; roles: string[]; character_name: string }[]
  >([]);
  const [expandedCreditIdx, setExpandedCreditIdx] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState('');


  // Deduplicated role checkboxes from membership_fee_tiers
  const roleOptions = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const d of designations) {
      if (d.designation && !seen.has(d.designation)) {
        seen.add(d.designation);
        list.push(d.designation);
      }
    }
    return list.length ? list : ['Director', 'Producer', 'Lead Actor', 'Cinematographer', 'Editor'];
  }, [designations]);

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
    setPoster2Url('');
    setPoster3Url('');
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
    setPoster2Url(f.additional_posters?.[0] || '');
    setPoster3Url(f.additional_posters?.[1] || '');
    setTrailerUrl(f.youtube_trailer_url || '');
    // Group existing rows by professional_id so multiple roles appear checked under one person
    const grouped: { professional_id: string; roles: string[]; character_name: string }[] = [];
    for (const c of f.film_credits || []) {
      const existing = grouped.find((g) => g.professional_id === c.professional_id);
      if (existing) {
        if (c.credit_role && !existing.roles.includes(c.credit_role)) {
          existing.roles.push(c.credit_role);
        }
        if (c.character_name && !existing.character_name) {
          existing.character_name = c.character_name;
        }
      } else {
        grouped.push({
          professional_id: c.professional_id,
          roles: c.credit_role ? [c.credit_role] : [],
          character_name: c.character_name || '',
        });
      }
    }
    setCredits(grouped);
    setExpandedCreditIdx(null);
    setErrorMsg('');
    setShowForm(true);
  }

  function toggleGenre(g: string) {
    setGenres((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  }

  function addCreditRow() {
    if (!professionals.length) return;
    const usedIds = new Set(credits.map((c) => c.professional_id));
    const nextPro = professionals.find((p) => !usedIds.has(p.id)) || professionals[0];
    setCredits((prev) => {
      const next = [
        ...prev,
        {
          professional_id: nextPro.id,
          roles: [roleOptions[0] || 'Director'],
          character_name: '',
        },
      ];
      setExpandedCreditIdx(next.length - 1);
      return next;
    });
  }

  function toggleCreditRole(rowIndex: number, role: string) {
    setCredits((prev) =>
      prev.map((row, idx) => {
        if (idx !== rowIndex) return row;
        const exists = row.roles.includes(role);
        const nextRoles = exists
          ? row.roles.filter((r) => r !== role)
          : [...row.roles, role];
        return { ...row, roles: nextRoles };
      })
    );
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');

    // Expand each checked role back into individual film_credits rows for the database
    const flattenedCredits = credits.flatMap((person) =>
      person.roles.map((role) => ({
        professional_id: person.professional_id,
        credit_role: role,
        character_name: /actor|actress|cast/i.test(role) ? person.character_name : '',
      }))
    );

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
          additional_posters: [poster2Url, poster3Url].filter(Boolean),
          youtube_trailer_url: trailerUrl,
          production_company_id: companyId || null,
          credits: flattenedCredits,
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

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Synopsis</label>
              <textarea rows={3} value={synopsis} onChange={(e) => setSynopsis(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-sm" />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <FileUploadField
                label="Poster 1 (Main Theatrical) *"
                folder="posters"
                accept="image/*"
                value={posterUrl}
                onUploaded={setPosterUrl}
                hint="Primary vertical poster"
              />
              <FileUploadField
                label="Poster 2 (Alternate / Teaser)"
                folder="posters"
                accept="image/*"
                value={poster2Url}
                onUploaded={setPoster2Url}
                hint="Optional 2nd poster"
              />
              <FileUploadField
                label="Poster 3 (Character / Still)"
                folder="posters"
                accept="image/*"
                value={poster3Url}
                onUploaded={setPoster3Url}
                hint="Optional 3rd poster"
              />
            </div>
          </div>

          <div className="space-y-2 border-t border-zinc-100 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-800">
                Cast &amp; Crew Credits ({credits.length})
              </span>
              <button
                type="button"
                onClick={addCreditRow}
                className="rounded-lg bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-700"
              >
                + Add Person
              </button>
            </div>

            {credits.map((c, i) => {
              const isExpanded = expandedCreditIdx === i;
              const hasActingRole = c.roles.some((r) => /actor|actress|cast/i.test(r));
              const combinedOptions = Array.from(new Set([...roleOptions, ...c.roles]));

              return (
                <div
                  key={i}
                  className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-2.5 transition"
                >
                  {/* Compact Header Row (Always Visible) */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                      <select
                        value={c.professional_id}
                        onChange={(e) =>
                          setCredits((prev) =>
                            prev.map((row, idx) =>
                              idx === i ? { ...row, professional_id: e.target.value } : row
                            )
                          )
                        }
                        className="min-w-[180px] rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-900"
                      >
                        {professionals.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.display_name}
                          </option>
                        ))}
                      </select>

                      {(hasActingRole || c.character_name) && (
                        <input
                          type="text"
                          placeholder="Character (if actor)"
                          value={c.character_name}
                          onChange={(e) =>
                            setCredits((prev) =>
                              prev.map((row, idx) =>
                                idx === i ? { ...row, character_name: e.target.value } : row
                              )
                            )
                          }
                          className="w-40 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs"
                        />
                      )}

                      {/* Minimized Summary Pills of Selected Roles */}
                      {!isExpanded && (
                        <div className="flex flex-wrap items-center gap-1">
                          {c.roles.length > 0 ? (
                            c.roles.map((role) => (
                              <span
                                key={role}
                                className="rounded-md bg-amber-100/90 px-2 py-0.5 text-[11px] font-semibold text-amber-950 ring-1 ring-amber-300/80"
                              >
                                {role}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] italic text-zinc-400">
                              No roles selected
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setExpandedCreditIdx(isExpanded ? null : i)}
                        className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:border-amber-600 hover:text-amber-800"
                      >
                        {isExpanded ? 'Minimize ▲' : `Select Roles (${c.roles.length}) ▼`}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setCredits((prev) => prev.filter((_, idx) => idx !== i));
                          if (expandedCreditIdx === i) setExpandedCreditIdx(null);
                        }}
                        className="text-xs font-semibold text-red-600 hover:text-red-800"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Expanded Multi-Role Checklist */}
                  {isExpanded && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-zinc-200/80 pt-2.5">
                      {combinedOptions.map((role) => {
                        const checked = c.roles.includes(role);
                        return (
                          <label
                            key={role}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                              checked
                                ? 'border-amber-600 bg-amber-50 font-semibold text-amber-950'
                                : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCreditRole(i, role)}
                              className="h-3.5 w-3.5 rounded border-zinc-300 text-amber-700 focus:ring-amber-600"
                            />
                            <span>{role}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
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
