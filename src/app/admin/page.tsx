import Link from 'next/link';
import { createServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const supabase = await createServerSupabase();

  const [membersCount, filmsCount, awardsCount] = await Promise.all([
    supabase.from('members').select('*', { count: 'exact', head: true }),
    supabase.from('films').select('*', { count: 'exact', head: true }),
    supabase.from('awards_festivals').select('*', { count: 'exact', head: true }),
  ]);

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
    </div>
  );
}
