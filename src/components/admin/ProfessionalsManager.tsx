'use client';

import { useState, useMemo, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { FileUploadField } from '@/components/admin/FileUploadField';
import {
  saveProfessionalAction,
  toggleProFlagsAction,
} from '@/app/admin/professionals/actions';

export interface ProCreditRow {
  id?: string;
  film_id: string;
  credit_role: string;
  character_name: string | null;
  films?: { id: string; title: string; release_year: number } | null;
}

export interface ProfessionalRecord {
  id: string;
  member_id: string | null;
  slug: string;
  display_name: string;
  professional_category: string | null;
  bio_summary: string | null;
  reported_films: string | null;
  education_level: string | null;
  professional_experience: string | null;
  profile_pic_url: string | null;
  gallery_urls: string[] | null;
  social_links: Record<string, string> | null;
  public_email: string | null;
  is_published: boolean;
  is_featured: boolean;
  members?: {
    fab_member_id: string | null;
    full_name: string;
    status: string;
    reported_films?: string | null;
  } | null;
  film_credits?: ProCreditRow[];
}

interface Props {
  initialProfessionals: ProfessionalRecord[];
  films: { id: string; title: string; release_year: number }[];
  designations: { id: string; designation: string }[];
}

export function ProfessionalsManager({
  initialProfessionals,
  films,
  designations,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pros, setPros] = useState<ProfessionalRecord[]>(initialProfessionals);

  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState<'all' | 'published' | 'hidden' | 'featured'>('all');

  // Edit / Create Drawer State
  const [showForm, setShowForm] = useState(false);
  const [editingPro, setEditingPro] = useState<ProfessionalRecord | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [category, setCategory] = useState('');
  const [experience, setExperience] = useState('');
  const [education, setEducation] = useState('');
  const [publicEmail, setPublicEmail] = useState('');
  const [bioSummary, setBioSummary] = useState('');
  const [reportedFilms, setReportedFilms] = useState('');
  const [profilePicUrl, setProfilePicUrl] = useState('');
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [tiktokUrl, setTiktokUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [credits, setCredits] = useState<
    { film_id: string; credit_role: string; character_name: string }[]
  >([]);
  const [errorMsg, setErrorMsg] = useState('');

  const roleOptions = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const d of designations) {
      if (d.designation && !seen.has(d.designation)) {
        seen.add(d.designation);
        list.push(d.designation);
      }
    }
    return list.length
      ? list
      : ['Director', 'Producer', 'Lead Actor', 'Cinematographer', 'Editor', 'Writer'];
  }, [designations]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pros.filter((p) => {
      if (statusTab === 'published' && !p.is_published) return false;
      if (statusTab === 'hidden' && p.is_published) return false;
      if (statusTab === 'featured' && !p.is_featured) return false;
      if (!q) return true;
      return (
        p.display_name.toLowerCase().includes(q) ||
        p.professional_category?.toLowerCase().includes(q) ||
        p.members?.fab_member_id?.toLowerCase().includes(q) ||
        p.reported_films?.toLowerCase().includes(q) ||
        p.members?.reported_films?.toLowerCase().includes(q)
      );
    });
  }, [pros, search, statusTab]);

  function openNew() {
    setEditingPro(null);
    setDisplayName('');
    setCategory(roleOptions[0] || 'Director');
    setExperience('');
    setEducation('');
    setPublicEmail('');
    setBioSummary('');
    setReportedFilms('');
    setProfilePicUrl('');
    setGalleryUrls([]);
    setNewGalleryUrl('');
    setYoutubeUrl('');
    setFacebookUrl('');
    setTiktokUrl('');
    setIsPublished(true);
    setIsFeatured(false);
    setCredits([]);
    setErrorMsg('');
    setShowForm(true);
  }

  function openEdit(p: ProfessionalRecord) {
    setEditingPro(p);
    setDisplayName(p.display_name);
    setCategory(p.professional_category || '');
    setExperience(p.professional_experience || '');
    setEducation(p.education_level || '');
    setPublicEmail(p.public_email || '');
    setBioSummary(p.bio_summary || '');
    setReportedFilms(p.reported_films || p.members?.reported_films || '');
    setProfilePicUrl(p.profile_pic_url || '');
    setGalleryUrls(Array.isArray(p.gallery_urls) ? p.gallery_urls : []);
    setNewGalleryUrl('');
    setYoutubeUrl(p.social_links?.youtube || '');
    setFacebookUrl(p.social_links?.facebook || '');
    setTiktokUrl(p.social_links?.tiktok || '');
    setIsPublished(Boolean(p.is_published));
    setIsFeatured(Boolean(p.is_featured));
    setCredits(
      (p.film_credits || []).map((c) => ({
        film_id: c.film_id,
        credit_role: c.credit_role,
        character_name: c.character_name || '',
      }))
    );
    setErrorMsg('');
    setShowForm(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    startTransition(async () => {
      const res = await saveProfessionalAction(
        {
          display_name: displayName,
          professional_category: category,
          bio_summary: bioSummary,
          reported_films: reportedFilms,
          education_level: education,
          professional_experience: experience,
          public_email: publicEmail,
          profile_pic_url: profilePicUrl,
          gallery_urls: galleryUrls,
          social_links: {
            youtube: youtubeUrl,
            facebook: facebookUrl,
            tiktok: tiktokUrl,
          },
          is_published: isPublished,
          is_featured: isFeatured,
          credits,
        },
        editingPro?.id
      );
      if (res.error) {
        setErrorMsg(res.error);
        return;
      }
      setShowForm(false);
      router.refresh();
    });
  }

  function quickToggle(p: ProfessionalRecord, field: 'is_published' | 'is_featured') {
    const nextVal = !p[field];
    setPros((prev) =>
      prev.map((item) => (item.id === p.id ? { ...item, [field]: nextVal } : item))
    );
    startTransition(async () => {
      await toggleProFlagsAction(p.id, { [field]: nextVal });
      router.refresh();
    });
  }
  return (
    <div className="space-y-4">
      {/* Status Tabs & Search Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'all', label: `All (${pros.length})` },
            {
              key: 'published',
              label: `BMDB Live (${pros.filter((p) => p.is_published).length})`,
            },
            {
              key: 'featured',
              label: `★ Featured (${pros.filter((p) => p.is_featured).length})`,
            },
            {
              key: 'hidden',
              label: `Unpublished (${pros.filter((p) => !p.is_published).length})`,
            },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setStatusTab(t.key as typeof statusTab)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                statusTab === t.key
                  ? 'bg-[#2C1A12] text-amber-300'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search artist, FAB ID, craft, or reported films..."
            className="w-full rounded-xl border border-zinc-300 px-3 py-1.5 text-xs focus:border-amber-600 focus:outline-none sm:w-64"
          />
          <button
            type="button"
            onClick={openNew}
            className="rounded-xl bg-amber-700 px-4 py-1.5 text-xs font-bold text-white hover:bg-amber-800"
          >
            + Add Artist / Legend
          </button>
        </div>
      </div>

      {/* Edit / Create Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-amber-300 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-[#2C1A12]">
                {editingPro
                  ? `Edit BMDB Profile: ${editingPro.display_name}`
                  : 'Add Non-Member / Historical Film Professional'}
              </h3>
              {editingPro?.members?.fab_member_id && (
                <p className="font-mono text-[11px] font-bold text-amber-800">
                  Linked FAB Member: {editingPro.members.fab_member_id} ({editingPro.members.full_name})
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-zinc-300 px-3 py-1 text-xs font-bold text-zinc-600 hover:bg-zinc-100"
            >
              Cancel ✕
            </button>
          </div>

          {errorMsg && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {errorMsg}
            </div>
          )}

          {/* Self-Reported Films Callout Banner for Easy Mapping */}
          {reportedFilms && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/80 p-3 text-xs text-sky-950">
              <span className="font-bold">🎬 Self-Reported Films &amp; Roles: </span>
              <span>{reportedFilms}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Display / Stage Name *
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Primary Craft / Role
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
              >
                {category && !roleOptions.includes(category) && (
                  <option value={category}>{category}</option>
                )}
                {roleOptions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Experience
              </label>
              <input
                type="text"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="e.g., 12 Years"
                className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Education / Public Email
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="Degree"
                  className="w-full rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs"
                />
                <input
                  type="email"
                  value={publicEmail}
                  onChange={(e) => setPublicEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-700">
                  Biography
                </label>
                <textarea
                  rows={3}
                  value={bioSummary}
                  onChange={(e) => setBioSummary(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-700">
                  Social Links (Validated)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="url"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="YouTube URL"
                    className="rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="url"
                    value={facebookUrl}
                    onChange={(e) => setFacebookUrl(e.target.value)}
                    placeholder="Facebook URL"
                    className="rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="url"
                    value={tiktokUrl}
                    onChange={(e) => setTiktokUrl(e.target.value)}
                    placeholder="TikTok URL"
                    className="rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Primary Portrait + Multiple Gallery Photos (IMDb Style) */}
            <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3">
              <FileUploadField
                label="Primary Profile Portrait"
                folder="members"
                accept="image/*"
                value={profilePicUrl}
                onUploaded={setProfilePicUrl}
                hint="Main circular headshot"
              />

              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-700">
                  Additional Gallery Photos ({galleryUrls.length})
                </label>
                <FileUploadField
                  label="+ Upload Extra Photo / BTS Still"
                  folder="members"
                  accept="image/*"
                  value={newGalleryUrl}
                  onUploaded={(url) => {
                    if (url && !galleryUrls.includes(url)) {
                      setGalleryUrls((prev) => [...prev, url]);
                    }
                    setNewGalleryUrl('');
                  }}
                />
                             {galleryUrls.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {galleryUrls.map((url, idx) => (
                      <div key={url + idx} className="relative h-16 w-16">
                        <img
                          src={url}
                          alt={`Gallery ${idx + 1}`}
                          className="h-16 w-16 rounded-lg object-cover ring-1 ring-zinc-300"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setGalleryUrls((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-xs"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Official Filmography Credits Mapper */}
          <div className="space-y-2 border-t border-zinc-100 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-800">
                Official BMDB Filmography Credits ({credits.length})
              </span>
              <button
                type="button"
                disabled={films.length === 0}
                onClick={() =>
                  setCredits((prev) => [
                    ...prev,
                    {
                      film_id: films[0]?.id || '',
                      credit_role: category || roleOptions[0] || 'Actor',
                      character_name: '',
                    },
                  ])
                }
                className="rounded-lg bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-700 disabled:opacity-40"
              >
                + Link Film Credit
              </button>
            </div>

            {credits.map((c, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-2"
              >
                <select
                  value={c.film_id}
                  onChange={(e) =>
                    setCredits((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, film_id: e.target.value } : row
                      )
                    )
                  }
                  className="min-w-[200px] flex-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs font-semibold"
                >
                  {films.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.title} ({f.release_year})
                    </option>
                  ))}
                </select>

                <select
                  value={c.credit_role}
                  onChange={(e) =>
                    setCredits((prev) =>
                      prev.map((row, i) =>
                        i === idx
                          ? { ...row, credit_role: e.target.value }
                          : row
                      )
                    )
                  }
                  className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs"
                >
                  {c.credit_role && !roleOptions.includes(c.credit_role) && (
                    <option value={c.credit_role}>{c.credit_role}</option>
                  )}
                  {roleOptions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={c.character_name}
                  onChange={(e) =>
                    setCredits((prev) =>
                      prev.map((row, i) =>
                        i === idx
                          ? { ...row, character_name: e.target.value }
                          : row
                      )
                    )
                  }
                  placeholder="Character name (if actor)"
                  className="w-44 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs"
                />

                <button
                  type="button"
                  onClick={() =>
                    setCredits((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="text-xs font-semibold text-red-600 hover:text-red-800"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* Publish & Feature Checkboxes + Save Button */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-3">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-zinc-800">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 rounded border-zinc-300 text-sky-600"
                />
                <span>Published on Public BMDB</span>
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-zinc-800">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-zinc-300 text-amber-600"
                />
                <span>★ Featured on Homepage</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-amber-700 px-5 py-2 text-xs font-bold text-white hover:bg-amber-800 disabled:opacity-50"
            >
              {isPending ? 'Saving...' : 'Save Professional Profile'}
            </button>
          </div>
        </form>
      )}
      {/* Professionals Directory Cards Grid */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => {
          const selfReported = p.reported_films || p.members?.reported_films;
          const extraPhotosCount = Array.isArray(p.gallery_urls)
            ? p.gallery_urls.length
            : 0;

          return (
            <div
              key={p.id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs transition hover:border-amber-300"
            >
              <div className="flex gap-3">
                {p.profile_pic_url ? (
                  <img
                    src={p.profile_pic_url}
                    alt={p.display_name}
                    className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-amber-500/25"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-lg font-bold text-zinc-500">
                    {p.display_name[0]}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[10px] font-bold text-amber-800">
                      {p.members?.fab_member_id || 'HISTORICAL / LEGEND'}
                    </span>
                    <span className="text-[10px] font-semibold text-zinc-400">
                      {(p.film_credits || []).length} credits
                      {extraPhotosCount > 0
                        ? ` • +${extraPhotosCount} photos`
                        : ''}
                    </span>
                  </div>

                  <h4 className="mt-0.5 truncate text-sm font-bold text-zinc-900">
                    {p.display_name}
                  </h4>
                  <p className="truncate text-xs text-zinc-500">
                    {p.professional_category || 'Film Professional'}
                  </p>

                  {selfReported && (
                    <p className="mt-1 line-clamp-1 text-[10px] font-medium text-sky-800">
                      🎬 Reported: {selfReported}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => quickToggle(p, 'is_published')}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ring-1 ${
                      p.is_published
                        ? 'bg-sky-50 text-sky-700 ring-sky-200'
                        : 'bg-zinc-100 text-zinc-500 ring-zinc-300'
                    }`}
                  >
                    {p.is_published ? '✓ Live' : 'Hidden'}
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => quickToggle(p, 'is_featured')}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ring-1 ${
                      p.is_featured
                        ? 'bg-amber-600 text-white ring-amber-600'
                        : 'bg-zinc-100 text-zinc-600 ring-zinc-300 hover:bg-amber-100'
                    }`}
                  >
                    {p.is_featured ? '★ Featured' : '☆ Feature'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="font-bold text-amber-800 hover:text-amber-600"
                >
                  Edit Profile &amp; Credits &rarr;
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-xs text-zinc-500">
          No film professionals matched your filter.
        </div>
      )}
    </div>
  );
}
