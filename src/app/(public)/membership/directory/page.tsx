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
  { label: 'Registered / Inactive', value: 'registered' },
  { label: 'Active', value: 'active' },
  { label: 'Suspended', value: 'suspended' },
  { label: 'Resigned / Deceased', value: 'resigned_deceased' },
];

function renderStatusCell(member: any) {
  const raw = String(member.status || 'registered').toLowerCase();
  const encodedName = encodeURIComponent(member.full_name || '');

  if (raw === 'active') {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Active
      </span>
    );
  }

  if (raw === 'registered' || raw === 'inactive') {
    return (
      <div className="inline-flex flex-wrap items-center justify-end gap-1.5 sm:justify-start">
        <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Registered / Inactive
        </span>
        <Link
          href={`/membership/update-profile?name=${encodedName}`}
          className="rounded bg-[#B45309] px-2 py-0.5 text-[10px] font-bold text-white transition hover:bg-[#D97706]"
        >
          Update &rarr;
        </Link>
      </div>
    );
  }

  if (raw === 'suspended') {
    return (
      <div className="inline-flex flex-wrap items-center justify-end gap-1.5 sm:justify-start">
        <span className="inline-flex items-center gap-1 rounded bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700 ring-1 ring-red-200">
          <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
          Suspended
        </span>
        <Link
          href="/membership/grievance"
          className="rounded bg-[#2C1A12] px-2 py-0.5 text-[10px] font-bold text-white transition hover:bg-[#B45309]"
        >
          Grievance &rarr;
        </Link>
      </div>
    );
  }

  return (
    <span className="inline-flex items-center rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-bold text-zinc-700 ring-1 ring-zinc-300">
      Resigned / Deceased
    </span>
  );
}

const PAGE_SIZE = 25;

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
    .order('status', { ascending: true })
    .order('fab_member_id', { ascending: true })
    .range(from, to);
  if (cidQuery) {
    query = query.eq('cid_number', cidQuery);
  }

  if (activeGroup) {
    query = query.or(
      `professional_category.ilike.%${activeGroup}%,member_group.ilike.%${activeGroup}%`
    );
  }

  if (activeStatus !== 'ALL') {
    if (activeStatus === 'resigned_deceased') {
      query = query.in('status', ['resigned', 'deceased']);
    } else if (activeStatus === 'registered') {
      query = query.in('status', ['registered', 'inactive']);
    } else {
      query = query.eq('status', activeStatus);
    }
  }
  const { data: membersData, count } = await query;
  const members = membersData || [];
  const totalCount = count || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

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

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Registered Member Directory — Film Association of Bhutan',
    numberOfItems: totalCount,
    itemListElement: members.map((m: any, idx: number) => ({
      '@type': 'ListItem',
      position: from + idx + 1,
      name: m.full_name,
    })),
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Clean Header without Redundant Sub-nav Pills */}
      <div className="border-b border-zinc-200 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-semibold text-zinc-500">
            <Link href="/" className="hover:text-[#2C1A12]">
              Home
            </Link>
            <span>/</span>
            <span className="font-bold uppercase tracking-wider text-[#B45309]">
              Official Verification Registry
            </span>
          </nav>

          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link
              href="/membership/apply"
              className="text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-[#B45309]"
            >
              New Application
            </Link>
            <span className="text-zinc-300">|</span>
            <Link
              href="/membership/guide"
              className="text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-[#B45309]"
            >
              Membership TOR
            </Link>
          </div>
        </div>

        <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-4xl">
              Registered Member List
            </h1>
            <p className="mt-1 max-w-2xl text-xs text-zinc-600 sm:text-sm">
              Click on your name in the registry below to verify your CID and update your official FAB profile.
            </p>
          </div>

          <Link
            href="/membership/update-profile"
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#B45309] px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-[#D97706]"
          >
            Update Your Profile &rarr;
          </Link>
        </div>
      </div>

      {/* Two-Column Layout: Left Compact Filter (3 Cols) + Right Excel-Style Registry Table (9 Cols) */}
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-12">
        {/* Left Floating Sidebar */}
        <aside className="space-y-4 rounded-xl border border-zinc-300 bg-white p-4 shadow-2xs lg:sticky lg:top-24 lg:col-span-3">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
            <h2 className="font-[family-name:var(--font-oswald)] text-base font-bold uppercase text-[#2C1A12]">
              Filter Directory
            </h2>
            {(cidQuery || activeGroup || activeStatus !== 'ALL') && (
              <Link
                href="/membership/directory"
                className="text-[11px] font-bold text-[#B45309] hover:underline"
              >
                Clear All
              </Link>
            )}
          </div>

          {/* Search Strictly by CID Number Only */}
          <form method="GET" action="/membership/directory" className="space-y-2.5">
            <div>
              <label htmlFor="member-cid" className="block text-[11px] font-bold uppercase tracking-wider text-zinc-600">
                Search by CID Number
              </label>
              <input
                id="member-cid"
                type="text"
                name="cid"
                defaultValue={cidQuery}
                placeholder="11-digit CID number"
                className="mt-1 w-full rounded-md border border-zinc-300 bg-[#FAF8F5] px-2.5 py-1.5 font-mono text-xs focus:border-[#B45309] focus:bg-white focus:outline-none"
              />
            </div>

            {activeGroup && <input type="hidden" name="group" value={activeGroup} />}
            {activeStatus !== 'ALL' && <input type="hidden" name="status" value={activeStatus} />}

            <button
              type="submit"
              className="w-full rounded-md bg-[#2C1A12] py-1.5 text-xs font-bold text-white transition hover:bg-[#B45309]"
            >
              Find by CID
            </button>
          </form>

          {/* Status Filter */}
          <div className="border-t border-zinc-100 pt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Membership Status
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5 lg:flex-col lg:gap-1">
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
                    className={`rounded px-2.5 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? 'bg-[#2C1A12] text-amber-300'
                        : 'bg-[#FAF8F5] text-zinc-700 hover:bg-amber-50 hover:text-[#2C1A12]'
                    }`}
                  >
                    {st.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Craft Category Filter */}
          <div className="border-t border-zinc-100 pt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Categories
            </p>
            <div className="mt-2 flex max-h-64 flex-wrap gap-1.5 overflow-y-auto lg:flex-col lg:flex-nowrap lg:gap-1">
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
                    className={`rounded px-2.5 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? 'bg-[#2C1A12] text-amber-300'
                        : 'bg-[#FAF8F5] text-zinc-700 hover:bg-amber-50 hover:text-[#2C1A12]'
                    }`}
                  >
                    {cat === 'All' ? 'All Registered Members' : cat}
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Compact Excel-Style Member Ledger (9 Cols) */}
        <div className="overflow-hidden rounded-xl border border-zinc-300 bg-white shadow-2xs lg:col-span-9">
          {/* Top Spreadsheet Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-300 bg-[#F5F0EB] px-3 py-2 text-[11px] font-semibold text-[#5C4438]">
            <span>
              Showing{' '}
              <strong className="font-mono text-[#2C1A12]">
                {totalCount === 0 ? 0 : from + 1}&ndash;{Math.min(to + 1, totalCount)}
              </strong>{' '}
              of <strong className="font-mono text-[#2C1A12]">{totalCount}</strong> registered members
            </span>
            <span className="hidden text-[10px] uppercase tracking-wider text-[#78350F] sm:inline">
              Page {currentPage} of {totalPages}
            </span>
          </div>

          {members.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-500">
              No members matched your CID or filter criteria.
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="border-b border-zinc-300 bg-[#2C1A12] text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  <tr className="divide-x divide-white/10">
                    <th className="w-20 px-2.5 py-2 sm:px-3">FAB ID</th>
                    <th className="px-2.5 py-2 sm:px-3">Member Name</th>
                    <th className="hidden px-3 py-2 sm:table-cell">Gender</th>
                    <th className="hidden px-3 py-2 md:table-cell">Permanent Dzongkhag</th>
                    <th className="hidden px-3 py-2 lg:table-cell">Category / Craft</th>
                    <th className="px-2.5 py-2 text-right sm:px-3 sm:text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {members.map((m: any) => (
                    <tr
                      key={m.id}
                      className="divide-x divide-zinc-200/80 odd:bg-white even:bg-[#FAF6F0] transition-colors hover:bg-amber-100/60"
                    >
                      <td className="whitespace-nowrap px-2.5 py-1.5 font-mono text-[11px] font-bold text-[#9A3412] sm:px-3">
                        {m.fab_member_id || '—'}
                      </td>
                      <td className="px-2.5 py-1.5 sm:px-3">
                        <Link
                          href={`/membership/update-profile?name=${encodeURIComponent(m.full_name || '')}`}
                          title="Click to verify CID and update profile"
                          className="font-semibold text-[#2C1A12] underline decoration-amber-600/35 underline-offset-2 transition hover:text-[#B45309]"
                        >
                          {m.full_name}
                        </Link>
                        {m.stage_name && m.stage_name !== m.full_name && (
                          <span className="ml-1 text-[11px] font-normal text-zinc-500">
                            ({m.stage_name})
                          </span>
                        )}
                        {/* Compact Mobile Sub-line */}
                        <div className="mt-0.5 text-[10px] text-zinc-500 lg:hidden">
                          {m.professional_category || m.member_group || 'General Member'}
                        </div>

                      </td>
                      <td className="hidden whitespace-nowrap px-3 py-1.5 text-zinc-600 sm:table-cell">
                        {m.gender || '—'}
                      </td>
                      <td className="hidden whitespace-nowrap px-3 py-1.5 text-zinc-600 md:table-cell">
                        {m.permanent_dzongkhag || '—'}
                      </td>
                      <td className="hidden px-3 py-1.5 text-zinc-700 lg:table-cell">
                        {m.professional_category || m.member_group || 'General Member'}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-1.5 text-right sm:px-3 sm:text-left">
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
