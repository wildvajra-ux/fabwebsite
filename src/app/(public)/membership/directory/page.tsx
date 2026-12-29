import type { Metadata } from 'next';
import Link from 'next/link';
import { createServerSupabase } from '@/lib/supabase/server';
import { PaginationBar } from '@/components/public/PaginationBar';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Registered Member Directory — Film Association of Bhutan',
  description:
    'Official registry of members of the Film Association of Bhutan (FAB), searchable by Citizenship Identity (CID) number, category, and membership status.',
};


const STATUS_FILTERS = [
  { label: 'All Statuses', value: 'ALL' },
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'Suspended', value: 'suspended' },
  { label: 'Resigned / Expired', value: 'resigned_expired' },
];

function renderStatusCell(member: any) {
  const raw = String(member.status || 'active').toLowerCase();
  const encodedName = encodeURIComponent(member.full_name || '');

  if (raw === 'active') {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
        Active
      </span>
    );
  }

  if (raw === 'inactive') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
          Inactive
        </span>
        <Link
          href={`/membership/apply?mode=renewal&name=${encodedName}`}
          className="rounded-md bg-[#B45309] px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-[#D97706]"
        >
          Renew →
        </Link>
      </div>
    );
  }

  if (raw === 'suspended') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 ring-1 ring-red-200">
          Suspended
        </span>
        <Link
          href="/membership/grievance"
          className="rounded-md bg-[#2C1A12] px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-[#B45309]"
        >
          Grievance Redressal →
        </Link>
      </div>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 ring-1 ring-zinc-300">
      Resigned / Expired
    </span>
  );
}

const PAGE_SIZE = 15;

export default async function RegisteredMemberDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ cid?: string; group?: string; status?: string; page?: string }>;
}) {
  const { cid, group, status, page } = await searchParams;
  const cidQuery = cid?.trim() || '';
  const activeGroup = group && group !== 'All' ? group : '';
  const activeStatus = status && status !== 'ALL' ? status : 'ALL';
  const currentPage = Math.max(1, Number(page) || 1);
  const from = (currentPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createServerSupabase();
  let query = supabase
    .from('members')
    .select(
      'id, fab_member_id, full_name, stage_name, gender, permanent_dzongkhag, member_group, professional_category, status',
      { count: 'exact' }
    )
    .order('fab_member_id', { ascending: true })
    .range(from, to);

  // Search strictly by CID number only
  if (cidQuery) {
    query = query.eq('cid_number', cidQuery);
  }

  if (activeGroup) {
    query = query.or(
      `professional_category.ilike.%${activeGroup}%,member_group.ilike.%${activeGroup}%`
    );
  }

  if (activeStatus !== 'ALL') {
    if (activeStatus === 'resigned_expired') {
      query = query.in('status', ['resigned', 'expired']);
    } else {
      query = query.eq('status', activeStatus);
    }
  }

  const { data: membersData, count } = await query;
  const members = membersData || [];
  const totalPages = Math.max(1, Math.ceil((count || 0) / PAGE_SIZE));

  const { data: catRows } = await supabase
    .from('members')
    .select('professional_category, member_group');

  const dynamicCategories = Array.from(
    new Set(
      (catRows || [])
        .map((r: any) => r.professional_category || r.member_group)
        .filter((val): val is string => Boolean(val && val.trim()))
    )
  ).sort();

  const categoryOptions = ['All', ...dynamicCategories];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      {/* Header & Membership Sub-nav */}
      <div className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Official Verification Registry
        </span>
        <div className="mt-1 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
              Registered Member List
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
              Click on your name in the directory below to verify your CID and update your official FAB profile.
            </p>
          </div>

          <Link
            href="/membership/update-profile"
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#B45309] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#D97706] sm:text-sm"
          >
            Update Your Profile →
          </Link>
        </div>

        {/* Membership Sub-navigation */}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/membership/update-profile"
            className="rounded-lg bg-[#F3F4F7] px-3.5 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12]"
          >
            Update Profile
          </Link>
          <Link
            href="/membership/apply"
            className="rounded-lg bg-[#F3F4F7] px-3.5 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12]"
          >
            Apply / Renew
          </Link>
          <Link
            href="/membership/directory"
            className="rounded-lg bg-[#2C1A12] px-3.5 py-2 text-xs font-bold text-white"
          >
            Registered Member List
          </Link>
          <Link
            href="/membership/services"
            className="rounded-lg bg-[#F3F4F7] px-3.5 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12]"
          >
            Member Services
          </Link>
          <Link
            href="/membership/grievance"
            className="rounded-lg bg-[#F3F4F7] px-3.5 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12]"
          >
            Grievance Redressal
          </Link>
          <Link
            href="/membership/guide"
            className="rounded-lg bg-[#F3F4F7] px-3.5 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12]"
          >
            Membership Guide &amp; TOR
          </Link>
        </div>
      </div>

      {/* Two-Column Layout: Left Floating Filter (3 Cols) + Right Expanded Member Table (9 Cols) */}
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        {/* Left Floating Sidebar */}
        <aside className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs lg:sticky lg:top-24 lg:col-span-3">
          <h2 className="font-[family-name:var(--font-oswald)] text-lg font-bold uppercase text-[#2C1A12]">
            Filter Directory
          </h2>

          {/* Search Strictly by CID Number Only */}
          <form method="GET" action="/membership/directory" className="space-y-3">
            <div>
              <label htmlFor="member-cid" className="block text-xs font-semibold text-zinc-700">
                Search by CID Number Only
              </label>
              <input
                id="member-cid"
                type="text"
                name="cid"
                defaultValue={cidQuery}
                placeholder="Enter 11-digit CID number"
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3 py-2 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
              />
            </div>

            {activeGroup && <input type="hidden" name="group" value={activeGroup} />}
            {activeStatus !== 'ALL' && <input type="hidden" name="status" value={activeStatus} />}

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-[#2C1A12] py-2 text-xs font-bold text-white transition hover:bg-[#B45309]"
              >
                Find by CID
              </button>
              {(cidQuery || activeGroup || activeStatus !== 'ALL') && (
                <Link
                  href="/membership/directory"
                  className="rounded-lg border border-zinc-300 bg-[#F3F4F7] px-3 py-2 text-xs font-bold text-zinc-700 hover:bg-zinc-200"
                >
                  Reset
                </Link>
              )}
            </div>
          </form>

          {/* Status Filter */}
          <div className="border-t border-zinc-100 pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Membership Status
            </p>
            <div className="mt-2.5 flex flex-col gap-1.5">
              {STATUS_FILTERS.map((st) => {
                const selected = activeStatus === st.value;
                const params = new URLSearchParams();
                if (activeGroup) params.set('group', activeGroup);
                if (st.value !== 'ALL') params.set('status', st.value);
                const href = params.toString()
                  ? `/membership/directory?${params.toString()}`
                  : '/membership/directory';

                return (
                  <Link
                    key={st.value}
                    href={href}
                    className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                      selected
                        ? 'bg-[#2C1A12] text-white'
                        : 'bg-[#F9FBFC] text-zinc-700 hover:bg-[#EEF6FF] hover:text-[#2C1A12]'
                    }`}
                  >
                    {st.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Craft Category Filter */}
          <div className="border-t border-zinc-100 pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Categories
            </p>
            <div className="mt-2.5 flex flex-col gap-1.5">
              {categoryOptions.map((cat) => {
                const selected = (activeGroup || 'All') === cat;
                const params = new URLSearchParams();
                if (cat !== 'All') params.set('group', cat);
                if (activeStatus !== 'ALL') params.set('status', activeStatus);
                const href = params.toString()
                  ? `/membership/directory?${params.toString()}`
                  : '/membership/directory';

                return (
                  <Link
                    key={cat}
                    href={href}
                    className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                      selected
                        ? 'bg-[#2C1A12] text-white'
                        : 'bg-[#F9FBFC] text-zinc-700 hover:bg-[#EEF6FF] hover:text-[#2C1A12]'
                    }`}
                  >
                    {cat === 'All' ? 'All Registered Members' : cat}
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>


        {/* Right Expanded Member Table (9 Cols) */}
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs lg:col-span-9">
          {members.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-500">
              No members matched your CID or filter criteria.
            </div>
          ) : (
            <div className="w-full overflow-hidden">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-zinc-200 bg-[#F3F4F7] text-[11px] font-bold uppercase tracking-wider text-[#2C1A12] sm:text-xs">
                  <tr>
                    <th className="px-2.5 py-3 sm:px-4 sm:py-3.5">FAB ID</th>
                    <th className="px-2.5 py-3 sm:px-4 sm:py-3.5">Member Name</th>
                    <th className="hidden px-4 py-3.5 sm:table-cell">Gender</th>
                    <th className="hidden px-4 py-3.5 sm:table-cell">Permanent Dzongkhag</th>
                    <th className="hidden px-4 py-3.5 md:table-cell">Category / Craft</th>
                    <th className="px-2.5 py-3 text-right sm:px-4 sm:py-3.5 sm:text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {members.map((m: any) => (
                    <tr key={m.id} className="transition hover:bg-[#EEF6FF]/50">
                      <td className="whitespace-nowrap px-2.5 py-3 font-mono text-[11px] font-bold text-[#B45309] sm:px-4 sm:py-3.5 sm:text-xs">
                        {m.fab_member_id || '—'}
                      </td>
                      <td className="px-2.5 py-3 sm:px-4 sm:py-3.5">
                        <Link
                          href={`/membership/update-profile?name=${encodeURIComponent(m.full_name || '')}`}
                          title="Click to verify CID and update profile"
                          className="font-semibold text-[#2C1A12] underline decoration-amber-600/40 underline-offset-4 transition hover:text-[#B45309]"
                        >
                          {m.full_name}
                        </Link>
                        {m.stage_name && m.stage_name !== m.full_name && (
                          <span className="ml-1.5 text-xs font-normal text-zinc-500">
                            ({m.stage_name})
                          </span>
                        )}
                        <div className="mt-0.5 text-[10px] text-zinc-500 md:hidden">
                          {m.professional_category || m.member_group || 'General Member'}
                        </div>
                      </td>
                      <td className="hidden whitespace-nowrap px-4 py-3.5 text-xs text-zinc-600 sm:table-cell">
                        {m.gender || '—'}
                      </td>
                      <td className="hidden whitespace-nowrap px-4 py-3.5 text-xs text-zinc-600 sm:table-cell">
                        {m.permanent_dzongkhag || '—'}
                      </td>
                      <td className="hidden px-4 py-3.5 text-xs text-zinc-600 md:table-cell">
                        {m.professional_category || m.member_group || 'General Member'}
                      </td>
                      <td className="px-2.5 py-3 text-right sm:px-4 sm:py-3.5 sm:text-left">
                        {renderStatusCell(m)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <PaginationBar
            currentPage={currentPage}
            totalPages={totalPages}
            basePath="/membership/directory"
            queryParams={{
              cid: cidQuery,
              group: activeGroup,
              status: activeStatus,
            }}
          />
        </div>
      </div>
    </div>
  );
}
