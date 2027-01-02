import Link from 'next/link';
import { createServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const supabase = await createServerSupabase();

  const [
    allMembersMetaRes,
    prosCountRes,
    companiesCountRes,
    filmsCountRes,
    missingPosterRes,
    activeScreeningsRes,
    newHireRes,
    pendingMemberGrievRes,
    pendingLegacyGrievRes,
    recentMembersRes,
    recentHireRes,
  ] = await Promise.all([
    supabase.from('members').select('status, admin_notes'),
    supabase
      .from('film_professionals')
      .select('id', { count: 'exact', head: true })
      .eq('is_published', true),
    supabase
      .from('production_companies')
      .select('id', { count: 'exact', head: true }),
    supabase.from('films').select('id', { count: 'exact', head: true }),
    supabase
      .from('films')
      .select('id', { count: 'exact', head: true })
      .or('poster_url.is.null,poster_url.eq.'),
    supabase
      .from('theatre_screenings')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'now_showing'),
    supabase
      .from('hire_requests')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'new'),
    supabase
      .from('member_grievances')
      .select('id', { count: 'exact', head: true })
      .in('status', ['pending', 'under_review']),
    supabase
      .from('grievances')
      .select('id', { count: 'exact', head: true })
      .in('status', ['open', 'pending', 'under_review']),
    supabase
      .from('members')
      .select(
        'id, fab_member_id, full_name, professional_category, status, admin_notes, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('hire_requests')
      .select('id, professional_name, client_name, project_type, status, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const allMembersMeta = allMembersMetaRes.data || [];
  const totalMembers = allMembersMeta.length;
  const activeMembers = allMembersMeta.filter((m) => m.status === 'active').length;
  const registeredMembers = allMembersMeta.filter(
    (m) => m.status === 'registered' || m.status === 'inactive'
  ).length;
  const pendingReviewCount = allMembersMeta.filter((m) =>
    m.admin_notes?.startsWith('Online ')
  ).length;
  const publishedPros = prosCountRes.count ?? 0;
  const totalCompanies = companiesCountRes.count ?? 0;
  const totalFilms = filmsCountRes.count ?? 0;
  const missingPostersCount = missingPosterRes.count ?? 0;
  const nowShowingCount = activeScreeningsRes.count ?? 0;
  const newHireCount = newHireRes.count ?? 0;
  const openGrievancesCount =
    (pendingMemberGrievRes.count ?? 0) + (pendingLegacyGrievRes.count ?? 0);

  const alerts = [
    {
      count: pendingReviewCount,
      title: 'Online Member Applications / Updates Pending Review',
      subtitle: 'Verify CID, payment receipt, and activate membership status.',
      href: '/admin/members?review=1',
      cta: 'Review Applications',
      tone: 'border-red-200 bg-red-50 text-red-900',
      badge: 'bg-red-600 text-white',
    },
    {
      count: openGrievancesCount,
      title: 'Open / Under-Review Member Grievances',
      subtitle: 'Formal complaints awaiting Secretariat follow-up or resolution.',
      href: '/admin/grievances',
      cta: 'Open Grievance Inbox',
      tone: 'border-amber-300 bg-amber-50 text-amber-950',
      badge: 'bg-amber-700 text-white',
    },
    {
      count: newHireCount,
      title: 'New Talent Hire & Casting Requests',
      subtitle: 'Production houses & agencies requesting FAB artists/crew.',
      href: '/admin/hire-requests',
      cta: 'View Hire Requests',
      tone: 'border-sky-200 bg-sky-50 text-sky-950',
      badge: 'bg-sky-700 text-white',
    },
    {
      count: missingPostersCount,
      title: 'BMDB Films Missing Official Posters',
      subtitle: 'Upload posters so these archive films display cleanly online.',
      href: '/admin/films',
      cta: 'Update Films',
      tone: 'border-zinc-300 bg-zinc-100 text-zinc-900',
      badge: 'bg-zinc-800 text-white',
    },
  ].filter((a) => a.count > 0);
  return (
    <div className="space-y-6">
      {/* Header & Quick Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
            Film Association of Bhutan • Secretariat Control Center
          </span>
          <h2 className="mt-0.5 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-3xl">
            Admin Dashboard Overview
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/members/new"
            className="rounded-xl bg-[#2C1A12] px-3.5 py-2 text-xs font-bold text-amber-300 transition hover:bg-[#3E261B]"
          >
            + Register Member
          </Link>
          <Link
            href="/admin/films"
            className="rounded-xl bg-amber-700 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-amber-800"
          >
            + Add BMDB Film
          </Link>
          <Link
            href="/admin/production-companies"
            className="rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-bold text-zinc-800 transition hover:bg-zinc-50"
          >
            + Production House
          </Link>
        </div>
      </div>

      {/* 1. LIVE ACTION REQUIRED ALERTS */}
      {alerts.length > 0 && (
        <section aria-label="Action Required Alerts" className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
            Action Required ({alerts.length}{' '}
            {alerts.length === 1 ? 'Alert' : 'Alerts'})
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {alerts.map((alert) => (
              <div
                key={alert.title}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-4 shadow-2xs ${alert.tone}`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${alert.badge}`}
                    >
                      {alert.count}
                    </span>
                    <h4 className="truncate text-xs font-bold sm:text-sm">
                      {alert.title}
                    </h4>
                  </div>
                  <p className="mt-1 text-[11px] opacity-80">{alert.subtitle}</p>
                </div>

                <Link
                  href={alert.href}
                  className="shrink-0 rounded-xl bg-white/90 px-3 py-1.5 text-xs font-bold text-zinc-900 shadow-2xs transition hover:bg-white"
                >
                  {alert.cta} &rarr;
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 2. KEY ECOSYSTEM METRICS */}
      <section aria-label="Key Metrics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Link
          href="/admin/members"
          className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs transition hover:border-amber-400"
        >
          <p className="text-[11px] font-semibold text-zinc-500">Total Members</p>
          <p className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold text-[#2C1A12]">
            {totalMembers}
          </p>
          <p className="mt-0.5 text-[10px] font-semibold text-emerald-700">
            {activeMembers} Active • {registeredMembers} Registered
          </p>
        </Link>

        <Link
          href="/admin/professionals"
          className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs transition hover:border-amber-400"
        >
          <p className="text-[11px] font-semibold text-zinc-500">BMDB Professionals</p>
          <p className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold text-[#2C1A12]">
            {publishedPros}
          </p>
          <p className="mt-0.5 text-[10px] text-zinc-400">Live on public directory</p>
        </Link>

        <Link
          href="/admin/production-companies"
          className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs transition hover:border-amber-400"
        >
          <p className="text-[11px] font-semibold text-zinc-500">Production Houses</p>
          <p className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold text-[#2C1A12]">
            {totalCompanies}
          </p>
          <p className="mt-0.5 text-[10px] text-zinc-400">Registered companies</p>
        </Link>

        <Link
          href="/admin/films"
          className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs transition hover:border-amber-400"
        >
          <p className="text-[11px] font-semibold text-zinc-500">BMDB Films</p>
          <p className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold text-[#2C1A12]">
            {totalFilms}
          </p>
          <p className="mt-0.5 text-[10px] text-zinc-400">1989 – Present archive</p>
        </Link>

        <Link
          href="/admin/theatres"
          className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs transition hover:border-amber-400"
        >
          <p className="text-[11px] font-semibold text-zinc-500">Now Showing</p>
          <p className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold text-[#2C1A12]">
            {nowShowingCount}
          </p>
          <p className="mt-0.5 text-[10px] text-zinc-400">Active hall screenings</p>
        </Link>

        <Link
          href="/admin/grievances"
          className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs transition hover:border-amber-400"
        >
          <p className="text-[11px] font-semibold text-zinc-500">Open Grievances</p>
          <p className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold text-[#2C1A12]">
            {openGrievancesCount}
          </p>
          <p className="mt-0.5 text-[10px] text-zinc-400">Pending Secretariat review</p>
        </Link>
      </section>

      {/* 3. RECENT ACTIVITY FEEDS */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Latest Member Registrations / Updates */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs">
          <div className="mb-3 flex items-center justify-between border-b border-zinc-100 pb-2.5">
            <h3 className="text-sm font-bold text-[#2C1A12]">
              Recent Member Registrations &amp; Updates
            </h3>
            <Link
              href="/admin/members"
              className="text-xs font-bold text-[#B45309] hover:underline"
            >
              View All &rarr;
            </Link>
          </div>

          <div className="divide-y divide-zinc-100">
            {(recentMembersRes.data || []).map((m: any) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-2 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-zinc-900">
                    {m.full_name}{' '}
                    {m.fab_member_id && (
                      <span className="font-mono text-[11px] text-amber-800">
                        ({m.fab_member_id})
                      </span>
                    )}
                  </p>
                  <p className="truncate text-[11px] text-zinc-500">
                    {m.professional_category || 'General Member'}
                    {m.admin_notes ? ` • ${m.admin_notes}` : ''}
                  </p>
                </div>

                <Link
                  href={`/admin/members/${m.id}/edit`}
                  className="shrink-0 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-bold text-amber-800 hover:bg-amber-50"
                >
                  Review / Edit
                </Link>
              </div>
            ))}
          </div>
        </div>

              {/* Latest Talent Hire Requests */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs">
          <div className="mb-3 flex items-center justify-between border-b border-zinc-100 pb-2.5">
            <h3 className="text-sm font-bold text-[#2C1A12]">
              Recent Talent Hire &amp; Casting Inquiries
            </h3>
            <Link
              href="/admin/hire-requests"
              className="text-xs font-bold text-[#B45309] hover:underline"
            >
              View All &rarr;
            </Link>
          </div>

          {(recentHireRes.data || []).length === 0 ? (
            <p className="py-6 text-center text-xs text-zinc-400">
              No talent hire requests received yet.
            </p>
          ) : (
            <div className="divide-y divide-zinc-100">
              {(recentHireRes.data || []).map((hr: any) => {
                const isNew = hr.status === 'new';
                const badgeClass = isNew
                  ? 'bg-sky-100 text-sky-800'
                  : 'bg-zinc-100 text-zinc-600';

                return (
                  <div
                    key={hr.id}
                    className="flex items-center justify-between gap-2 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-zinc-900">
                        {hr.professional_name || 'Talent Inquiry'} &larr;{' '}
                        <span className="font-normal text-zinc-600">
                          {hr.client_name}
                        </span>
                      </p>
                      <p className="truncate text-[11px] text-zinc-500">
                        {hr.project_type || 'Production Inquiry'}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${badgeClass}`}
                    >
                      {hr.status || 'new'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
