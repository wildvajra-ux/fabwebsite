'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface ProRow {
  id: string;
  display_name: string;
  professional_category: string | null;
  profile_pic_url: string | null;
  is_published: boolean;
  is_featured: boolean | null;
}

export default function AdminProfessionalsPage() {
  const supabase = useMemo(() => createClient(), []);
  const [pros, setPros] = useState<ProRow[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    async function loadPros() {
      setLoading(true);
      const { data } = await supabase
        .from('film_professionals')
        .select('id, display_name, professional_category, profile_pic_url, is_published, is_featured')
        .eq('is_published', true)
        .not('member_id', 'is', null)
        .order('is_featured', { ascending: false })
        .order('display_name', { ascending: true });

      setPros((data as ProRow[]) || []);
      setLoading(false);
    }
    loadPros();
  }, [supabase]);

  async function toggleFeatured(pro: ProRow) {
    const next = !pro.is_featured;
    setSavingId(pro.id);
    setPros((prev) =>
      prev.map((p) => (p.id === pro.id ? { ...p, is_featured: next } : p))
    );
    await supabase
      .from('film_professionals')
      .update({ is_featured: next })
      .eq('id', pro.id);
    setSavingId(null);
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return pros;
    return pros.filter(
      (p) =>
        p.display_name.toLowerCase().includes(q) ||
        p.professional_category?.toLowerCase().includes(q)
    );
  }, [pros, search]);

  return (
    <div className="space-y-5">
      <div className="border-b border-zinc-200 pb-4">
        <h1 className="text-xl font-bold text-zinc-900 sm:text-2xl">
          Featured Film Professionals
        </h1>
        <p className="mt-1 text-xs text-zinc-500">
          Star up to 4 verified professionals to spotlight on the homepage and at the top of the directory.
        </p>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search professional by name or craft..."
        className="w-full max-w-md rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs focus:border-amber-600 focus:outline-none"
      />

      {loading ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-xs text-zinc-500">
          Loading film professionals...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 shadow-2xs"
            >
              <div className="flex min-w-0 items-center gap-3">
                {p.profile_pic_url ? (
                  <img
                    src={p.profile_pic_url}
                    alt={p.display_name}
                    className="h-10 w-10 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-bold text-zinc-600">
                    {p.display_name[0]}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-zinc-900">
                    {p.display_name}
                  </p>
                  <p className="truncate text-[11px] text-zinc-500">
                    {p.professional_category || 'Film Professional'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={savingId === p.id}
                onClick={() => toggleFeatured(p)}
                className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  p.is_featured
                    ? 'bg-amber-600 text-white shadow-2xs'
                    : 'bg-zinc-100 text-zinc-700 hover:bg-amber-100 hover:text-amber-900'
                }`}
              >
                {p.is_featured ? '★ Featured' : '☆ Feature'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
