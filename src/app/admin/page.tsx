import Link from 'next/link';
import { createServerSupabase } from '@/lib/supabase/server';
import { FeaturedToggleButton } from '@/components/admin/FeaturedToggleButton';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const supabase = await createServerSupabase();

  const [membersCount, filmsCount, awardsCount, pendingOnline] = await Promise.all([
    supabase.from('members').select('*', { count: 'exact', head: true }),
    supabase.from('films').select('*', { count: 'exact', head: true }),
    supabase.from('awards_festivals').select('*', { count: 'exact', head: true }),
    supabase
      .from('members')
      .select(
        'id, fab_member_id, full_name, professional_category, status, admin_notes, film_professionals ( is_featured )'
      )
      .ilike('admin_notes', 'Online %')
      .order('updated_at', { ascending: false }),
  ]);

  const newUpdates = pendingOnline.data ?? [];

  const stats = [
    { label: 'Registered Members', value: membersCount.count ?? 0, href: '/admin/members' },
    { label: 'BMDB Films (1989+)', value: filmsCount.count ?? 0, href: '/admin/films' },
    { label: 'Award Winners', value: awardsCount.count ?? 0, href: '/admin/awards' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 sm:text-2xl">Admin Overview</h2>
          <p className="text-xs text-zinc-500">Film Association of Bhutan Management Portal</p>
        </div>
        <Link
          href="/admin/members/new"
          className="rounded-xl bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800"
        >
          + Register Member
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs transition hover:border-amber-400"
          >
            <div className="text-xs font-medium text-zinc-500">{s.label}</div>
            <div className="mt-1 text-2xl font-bold text-zinc-900">{s.value}</div>
          </Link>
        ))}
      </div>

      {newUpdates.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-amber-300 bg-amber-50/50 shadow-2xs">
          <div className="flex items-center justify-between border-b border-amber-200 bg-amber-100/70 px-5 py-3">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white">
                {newUpdates.length} New
              </span>
              <h3 className="text-sm font-bold text-zinc-900">
                Profile Updates &amp; New Registrations Awaiting Activation
              </h3>
            </div>
            <Link
              href="/admin/members?review=1"
              className="text-xs font-semibold text-amber-900 underline hover:text-amber-700"
            >
              Open Review Controls &rarr;
            </Link>
          </div>

          <div className="divide-y divide-zinc-200 bg-white">
            {newUpdates.map((m) => {
              const proRecord = Array.isArray(m.film_professionals)
                ? m.film_professionals[0]
                : m.film_professionals;
              const isFeatured = Boolean(proRecord?.is_featured);

              return (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-amber-800">
                        {m.fab_member_id || 'Pending ID'}
                      </span>
                      <span className="font-bold text-zinc-900">{m.full_name}</span>
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                        {m.admin_notes}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      {m.professional_category || 'General Member'} • Status:{' '}
                      <strong>
                        {m.status === 'registered' ? 'Registered / Inactive' : m.status}
                      </strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <FeaturedToggleButton memberId={m.id} initialFeatured={isFeatured} />
                    <Link
                      href={`/admin/members/${m.id}/edit`}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                    >
                      Review &amp; Activate
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
