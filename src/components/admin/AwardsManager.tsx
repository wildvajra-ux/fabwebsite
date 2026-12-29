'use client';

import { useState, useMemo, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { FileUploadField } from '@/components/admin/FileUploadField';
import { saveAwardAction, deleteAwardAction } from '@/app/admin/awards/actions';

export interface AwardRecord {
  id: string;
  year: number;
  event_name: string;
  awarding_agency: string;
  award_category_id: string | null;
  award_category: string | null;
  award_rank: number | null;
  winner_name: string;
  film_id: string | null;
  member_id: string | null;
  professional_id: string | null;
  award_image_url: string | null;
  films: { title: string; release_year: number } | null;
  members: { fab_member_id: string; full_name: string } | null;
}

interface MemberOption {
  id: string;
  fab_member_id: string;
  full_name: string;
  stage_name: string | null;
  film_professionals: { id: string }[] | { id: string } | null;
}

interface Props {
  initialAwards: AwardRecord[];
  categories: { id: string; category_name: string; award_rank: number }[];
  films: { id: string; title: string; release_year: number }[];
  members: MemberOption[];
}

export function AwardsManager({ initialAwards, categories, films, members }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Filters
  const [yearFilter, setYearFilter] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [search, setSearch] = useState('');

  // Form fields
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [eventName, setEventName] = useState(`National Film Awards ${currentYear}`);
  const [agency, setAgency] = useState('Film Association of Bhutan');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [winnerName, setWinnerName] = useState('');
  const [filmId, setFilmId] = useState('');
  const [memberId, setMemberId] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const availableYears = useMemo(() => {
    const yrs = new Set<number>(initialAwards.map((a) => a.year));
    return Array.from(yrs).sort((a, b) => b - a);
  }, [initialAwards]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialAwards.filter((a) => {
      if (yearFilter && String(a.year) !== yearFilter) return false;
      if (catFilter && a.award_category_id !== catFilter) return false;
      if (q && !a.winner_name.toLowerCase().includes(q) && !a.films?.title.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [initialAwards, yearFilter, catFilter, search]);

  function openNew() {
    setEditingId(null);
    setYear(currentYear);
    setEventName(`National Film Awards ${currentYear}`);
    setAgency('Film Association of Bhutan');
    setCategoryId(categories[0]?.id || '');
    setWinnerName('');
    setFilmId('');
    setMemberId('');
    setImageUrl('');
    setErrorMsg('');
    setShowForm(true);
  }

  function openEdit(a: AwardRecord) {
    setEditingId(a.id);
    setYear(a.year);
    setEventName(a.event_name);
    setAgency(a.awarding_agency || 'Film Association of Bhutan');
    setCategoryId(a.award_category_id || categories[0]?.id || '');
    setWinnerName(a.winner_name);
    setFilmId(a.film_id || '');
    setMemberId(a.member_id || '');
    setImageUrl(a.award_image_url || '');
    setErrorMsg('');
    setShowForm(true);
  }
  function handleMemberPick(selectedMemberId: string) {
    setMemberId(selectedMemberId);
    const found = members.find((m) => m.id === selectedMemberId);
    if (found && !winnerName) {
      setWinnerName(found.stage_name || found.full_name);
    }
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const cat = categories.find((c) => c.id === categoryId);
    if (!cat) return;

    const pickedMember = members.find((m) => m.id === memberId);
    const proRecord = Array.isArray(pickedMember?.film_professionals)
      ? pickedMember.film_professionals[0]
      : pickedMember?.film_professionals;

    setErrorMsg('');
    startTransition(async () => {
      const res = await saveAwardAction(
        {
          year,
          event_name: eventName,
          awarding_agency: agency,
          award_category_id: cat.id,
          award_category: cat.category_name,
          award_rank: cat.award_rank,
          winner_name: winnerName,
          film_id: filmId || null,
          member_id: memberId || null,
          professional_id: proRecord?.id || null,
          award_image_url: imageUrl,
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

  function handleDelete(id: string, title: string) {
    if (!window.confirm(`Delete award record for "${title}"?`)) return;
    startTransition(async () => {
      await deleteAwardAction(id);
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
            placeholder="Search winner or film..."
            className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-xs sm:w-52"
          />
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="">All Award Years</option>
            {availableYears.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="">All 21 Award Types</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                #{c.award_rank} {c.category_name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="rounded-xl bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800"
        >
          + Add Award Winner
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-900">
              {editingId ? 'Edit Award Winner' : 'Record New Award Winner'}
            </h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-xs text-zinc-500">
              Cancel ✕
            </button>
          </div>

          {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Award Year *</label>
              <input type="number" min={2001} max={2100} required value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Award Category (21 Types) *</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm">
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    #{c.award_rank} — {c.category_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Event Name *</label>
              <input type="text" required value={eventName} onChange={(e) => setEventName(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Link FAB Member (Optional)</label>
              <select value={memberId} onChange={(e) => handleMemberPick(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm">
                <option value="">-- Select Member --</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fab_member_id} — {m.stage_name || m.full_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Winner Display Name *</label>
              <input type="text" required value={winnerName} onChange={(e) => setWinnerName(e.target.value)}
                placeholder="e.g. Karma Jerry" className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Winning Film (Optional)</label>
              <select value={filmId} onChange={(e) => setFilmId(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm">
                <option value="">-- Select Film --</option>
                {films.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.title} ({f.release_year})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <FileUploadField label="Award Ceremony Photo" folder="awards" accept="image/*"
            value={imageUrl} onUploaded={setImageUrl} hint="Trophy / winner photo" />

          <div className="flex justify-end">
            <button type="submit" disabled={isPending}
              className="rounded-xl bg-amber-700 px-5 py-2 text-xs font-semibold text-white hover:bg-amber-800">
              {isPending ? 'Saving...' : editingId ? 'Update Award' : 'Save Award'}
            </button>
          </div>
        </form>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((a) => (
          <div key={a.id} className="flex gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 shadow-2xs">
            {a.award_image_url ? (
              <img src={a.award_image_url} alt={a.winner_name} className="h-20 w-20 shrink-0 rounded-lg object-cover" />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-xs font-bold text-amber-800">
                #{a.award_rank || '★'}
              </div>
            )}
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                    {a.year}
                  </span>
                  <span className="text-[10px] font-medium text-zinc-400">Rank #{a.award_rank}</span>
                </div>
                <div className="mt-1 text-xs font-bold text-amber-800">{a.award_category}</div>
                <div className="text-sm font-bold text-zinc-900">{a.winner_name}</div>
                {a.films?.title && (
                  <div className="text-[11px] text-zinc-500">Film: {a.films.title}</div>
                )}
              </div>
              <div className="mt-2 flex justify-end gap-3 border-t border-zinc-100 pt-1.5 text-xs">
                <button type="button" onClick={() => openEdit(a)} className="font-semibold text-amber-800">
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(a.id, a.winner_name)} className="font-semibold text-red-600">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-xs text-zinc-500">
          No award records found. Click <strong>+ Add Award Winner</strong> to add one.
        </div>
      )}
    </div>
  );
}
