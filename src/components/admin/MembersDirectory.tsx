'use client';

import { useState, useMemo, useTransition, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  updateMemberStatusAction,
  deleteMemberAction,
  activateMemberAction,
  toggleMemberFeaturedAction,
  toggleMemberPublicBmdbAction,
  MemberStatus,
} from '@/app/admin/members/actions';

export interface MemberRow {
  id: string;
  fab_member_id: string;
  full_name: string;
  stage_name: string | null;
  cid_number: string | null;
  phone: string | null;
  status: MemberStatus;
  expiry_date: string | null;
  passport_photo_url: string | null;
  professional_category: string | null;
  reported_films?: string | null;
  is_film_professional?: boolean | null;
  admin_notes?: string | null;
  membership_type_id: string | null;
  member_category_id: string | null;
  membership_types: { name: string; code: string } | null;
  member_categories: { name: string; code: string } | null;
  film_professionals?:

    | { is_featured: boolean | null }[]
    | { is_featured: boolean | null }
    | null;
  production_companies?:

    | { company_name: string; bicma_license_no?: string | null }[]
    | { company_name: string; bicma_license_no?: string | null }
    | null;
}

interface Props {
  initialMembers: MemberRow[];
  membershipTypes: { id: string; name: string; code: string }[];
  categories: { id: string; name: string; code: string }[];
}

const STATUS_BADGE: Record<string, string> = {
  registered: 'bg-amber-50 text-amber-800 ring-amber-200',
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  suspended: 'bg-red-50 text-red-700 ring-red-200',
  resigned: 'bg-zinc-100 text-zinc-700 ring-zinc-300',
  deceased: 'bg-zinc-100 text-zinc-700 ring-zinc-300',
};

const PAGE_SIZE = 15;

function isMemberFeatured(m: MemberRow): boolean {
  if (!m.film_professionals) return false;
  if (Array.isArray(m.film_professionals)) {
    return Boolean(m.film_professionals[0]?.is_featured);
  }
  return Boolean(m.film_professionals.is_featured);
}

function getMemberCompany(m: MemberRow): string | null {
  if (!m.production_companies) return null;
  if (Array.isArray(m.production_companies)) {
    return m.production_companies[0]?.company_name || null;
  }
  return m.production_companies.company_name || null;
}

function normalizeStatusValue(status: string): MemberStatus {
  if (status === 'inactive') return 'registered';
  if (status === 'deceased') return 'resigned';
  return (status as MemberStatus) || 'registered';
}

export function MembersDirectory({
  initialMembers,
  membershipTypes,
  categories,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reviewOnlyParam = searchParams.get('review') === '1';

  const [members, setMembers] = useState<MemberRow[]>(initialMembers);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [publicOnly, setPublicOnly] = useState(false);
  const [reviewOnly, setReviewOnly] = useState(reviewOnlyParam);
  const [currentPage, setCurrentPage] = useState(1);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setReviewOnly(reviewOnlyParam);
  }, [reviewOnlyParam]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    query,
    typeFilter,
    catFilter,
    statusFilter,
    featuredOnly,
    publicOnly,
    reviewOnly,
  ]);

  const statusCounts = useMemo(() => {
    const counts = {
      all: members.length,
      active: 0,
      registered: 0,
      suspended: 0,
      resigned: 0,
      review: 0,
    };
    members.forEach((m) => {
      const s = normalizeStatusValue(m.status);
      if (s === 'active') counts.active += 1;
      else if (s === 'registered') counts.registered += 1;
      else if (s === 'suspended') counts.suspended += 1;
      else if (s === 'resigned') counts.resigned += 1;
      if (m.admin_notes?.startsWith('Online ')) counts.review += 1;
    });
    return counts;
  }, [members]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const selectedCat = categories.find((c) => c.id === catFilter);
    return members.filter((m) => {
      const normStatus = normalizeStatusValue(m.status);
      if (reviewOnly && !m.admin_notes?.startsWith('Online ')) return false;
      if (featuredOnly && !isMemberFeatured(m)) return false;
      if (publicOnly && !m.is_film_professional) return false;
      if (typeFilter && m.membership_type_id !== typeFilter) return false;
      if (catFilter) {
        const matchesId = m.member_category_id === catFilter;
        const matchesCode =
          selectedCat &&
          m.member_categories?.code?.toLowerCase() ===
            selectedCat.code.toLowerCase();
        if (!matchesId && !matchesCode) return false;
      }
      if (statusFilter && normStatus !== statusFilter) return false;
      if (!q) return true;
      const company = getMemberCompany(m);
      return (
        m.fab_member_id?.toLowerCase().includes(q) ||
        m.full_name.toLowerCase().includes(q) ||
        m.stage_name?.toLowerCase().includes(q) ||
        m.cid_number?.includes(q) ||
        m.phone?.includes(q) ||
        company?.toLowerCase().includes(q) ||
        m.reported_films?.toLowerCase().includes(q)
      );
    });
  }, [
    members,
    categories,
    query,
    typeFilter,
    catFilter,
    statusFilter,
    featuredOnly,
    publicOnly,
    reviewOnly,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginated = useMemo(
    () => filtered.slice(startIndex, startIndex + PAGE_SIZE),
    [filtered, startIndex]
  );

  function handleStatusChange(id: string, nextStatus: MemberStatus) {
    const isRestricted = nextStatus === 'suspended' || nextStatus === 'resigned';
    setMembers((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              status: nextStatus,
              ...(isRestricted
                ? {
                    is_film_professional: false,
                    film_professionals: [{ is_featured: false }],
                  }
                : {}),
            }
          : m
      )
    );
    startTransition(async () => {
      await updateMemberStatusAction(id, nextStatus);
      router.refresh();
    });
  }

  function handleTogglePublic(member: MemberRow) {
    const nextPublic = !member.is_film_professional;
    setMembers((prev) =>
      prev.map((m) =>
        m.id === member.id
          ? {
              ...m,
              is_film_professional: nextPublic,
              ...(nextPublic
                ? {}
                : { film_professionals: [{ is_featured: false }] }),
            }
          : m
      )
    );
    startTransition(async () => {
      await toggleMemberPublicBmdbAction(member.id, nextPublic);
      router.refresh();
    });
  }

  function handleToggleFeatured(member: MemberRow) {
    const nextFeatured = !isMemberFeatured(member);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === member.id
          ? { ...m, film_professionals: [{ is_featured: nextFeatured }] }
          : m
      )
    );
    startTransition(async () => {
      await toggleMemberFeaturedAction(member.id, nextFeatured);
      router.refresh();
    });
  }

  function handleActivate(id: string) {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, status: 'active', admin_notes: 'Reviewed & Activated by Admin' }
          : m
      )
    );
    startTransition(async () => {
      await activateMemberAction(id);
      window.dispatchEvent(new Event('member-reviewed'));
      router.refresh();
    });
  }

  function handleDelete(id: string, name: string, fabId: string) {
    if (!window.confirm(`Delete member ${fabId || 'Unassigned'} (${name})? This cannot be undone.`)) return;
    setMembers((prev) => prev.filter((m) => m.id !== id));
    startTransition(async () => {
      await deleteMemberAction(id);
      window.dispatchEvent(new Event('member-reviewed'));
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {/* 1. SEPARATED ONE-CLICK MEMBERSHIP STATUS TABS */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: '', label: 'All Members', count: statusCounts.all },
          { key: 'active', label: 'Active', count: statusCounts.active },
          {
            key: 'registered',
            label: 'Registered / Inactive',
            count: statusCounts.registered,
          },
          {
            key: 'suspended',
            label: 'Suspended',
            count: statusCounts.suspended,
          },
          {
            key: 'resigned',
            label: 'Resigned / Expired',
            count: statusCounts.resigned,
          },
        ].map((tab) => {
          const isSelected = !reviewOnly && statusFilter === tab.key;
          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => {
                setReviewOnly(false);
                setStatusFilter(tab.key);
              }}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                isSelected
                  ? 'border-[#2C1A12] bg-[#2C1A12] text-amber-300 shadow-2xs'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:border-amber-400 hover:text-[#2C1A12]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  isSelected
                    ? 'bg-amber-500/20 text-amber-200'
                    : 'bg-zinc-100 text-zinc-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}

        {statusCounts.review > 0 && (
          <button
            type="button"
            onClick={() => setReviewOnly((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              reviewOnly
                ? 'border-red-600 bg-red-600 text-white shadow-2xs'
                : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
            }`}
          >
            <span>Online Applications / Updates</span>
            <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] text-red-800">
              {statusCounts.review}
            </span>
          </button>
        )}
      </div>

      {/* 2. COMPACT SEARCH & ATTRIBUTE FILTER BAR */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-zinc-200 bg-white p-3 shadow-2xs">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search FAB ID, name, CID, phone, production company, or film..."
          className="min-w-[220px] flex-1 rounded-xl border border-zinc-300 px-3 py-1.5 text-xs focus:border-amber-600 focus:outline-none"
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-xl border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
        >
          <option value="">All Types</option>
          {membershipTypes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-xl border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setPublicOnly((prev) => !prev)}
          className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
            publicOnly
              ? 'border-sky-600 bg-sky-600 text-white'
              : 'border-zinc-300 bg-white text-zinc-700 hover:bg-sky-50'
          }`}
        >
          {publicOnly ? '✓ Public BMDB' : 'Public BMDB'}
        </button>
        <button
          type="button"
          onClick={() => setFeaturedOnly((prev) => !prev)}
          className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
            featuredOnly
              ? 'border-amber-600 bg-amber-600 text-white'
              : 'border-zinc-300 bg-white text-zinc-700 hover:bg-amber-50'
          }`}
        >
          {featuredOnly ? '★ Featured' : '☆ Featured'}
        </button>
      </div>

      {/* 3. 3-COLUMN MEMBER CARD GRID */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
        {paginated.map((m) => {
          const normalizedStatus = normalizeStatusValue(m.status);
          const featured = isMemberFeatured(m);
          const isPublic = Boolean(m.is_film_professional);
          const needsReview = Boolean(m.admin_notes?.startsWith('Online '));
          const companyName = getMemberCompany(m);

          return (
            <div
              key={m.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-3.5 shadow-2xs transition ${
                needsReview
                  ? 'border-amber-400 ring-1 ring-amber-200'
                  : 'border-zinc-200 hover:border-amber-300'
              }`}
            >
              {/* Top Row: Photo + Member Details */}
              <div className="flex gap-3">
                {m.passport_photo_url ? (
                  <img
                    src={m.passport_photo_url}
                    alt={m.full_name}
                    className="h-20 w-16 shrink-0 rounded-lg object-cover ring-1 ring-zinc-200"
                  />
                ) : (
                  <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-sm font-bold text-zinc-400 ring-1 ring-zinc-200">
                    {m.full_name[0]}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[11px] font-bold text-amber-800">
                      {m.fab_member_id || 'NO ID'}
                    </span>
                    <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
                      {m.membership_types?.code || 'MEMBER'}
                    </span>
                  </div>

                  <h3 className="mt-0.5 truncate text-sm font-bold text-zinc-900">
                    {m.full_name}
                  </h3>
                  <p className="truncate text-[11px] text-zinc-500">
                    {m.professional_category ||
                      m.member_categories?.name ||
                      'General Member'}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-zinc-400">
                    {m.phone || m.cid_number || 'No contact'}
                  </p>

                  {companyName && (
                    <p className="mt-1 truncate rounded bg-amber-50/80 px-1.5 py-0.5 text-[10px] font-bold text-[#2C1A12]">
                      🏢 {companyName}
                    </p>
                  )}

                  {m.reported_films && (
                    <p className="mt-1 line-clamp-1 text-[10px] font-medium text-sky-800">
                      🎬 Films: {m.reported_films}
                    </p>
                  )}

                  {needsReview && (
                    <span className="mt-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                      {m.admin_notes}
                    </span>
                  )}
                </div>
              </div>

              {/* Bottom Bar: Public BMDB + Feature/Unfeature (when BMDB is On) + Status + Actions */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-zinc-100 pt-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  {normalizedStatus !== 'suspended' && normalizedStatus !== 'resigned' && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleTogglePublic(m)}
                      title="Toggle Public BMDB visibility"
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 transition ${
                        isPublic
                          ? 'bg-sky-50 text-sky-700 ring-sky-200 hover:bg-sky-100'
                          : 'bg-zinc-100 text-zinc-500 ring-zinc-300 hover:bg-zinc-200'
                      }`}
                    >
                      {isPublic ? '✓ BMDB' : 'BMDB Off'}
                    </button>
                  )}

                  {isPublic && normalizedStatus !== 'suspended' && normalizedStatus !== 'resigned' && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleToggleFeatured(m)}
                      title={featured ? 'Click to unfeature' : 'Click to feature'}
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 transition ${
                        featured
                          ? 'bg-amber-600 text-white ring-amber-600 hover:bg-amber-700'
                          : 'bg-zinc-100 text-zinc-600 ring-zinc-300 hover:bg-amber-100 hover:text-amber-900'
                      }`}
                    >
                      {featured ? '★ Unfeature' : '☆ Feature'}
                    </button>
                  )}

                  <select
                    disabled={isPending}
                    value={normalizedStatus}
                    onChange={(e) => handleStatusChange(m.id, e.target.value as MemberStatus)}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${
                      STATUS_BADGE[normalizedStatus] || STATUS_BADGE.registered
                    }`}
                  >
                    <option value="active">Active</option>
                    <option value="registered">Registered / Inactive</option>
                    <option value="suspended">Suspended</option>
                    <option value="resigned">Resigned / Expired</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  {needsReview && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleActivate(m.id)}
                      className="rounded bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                    >
                      Activate
                    </button>
                  )}
                  <Link
                    href={`/admin/members/${m.id}/edit`}
                    className="font-semibold text-amber-800 hover:text-amber-600"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(m.id, m.full_name, m.fab_member_id)}
                    className="font-semibold text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Bar */}
      {filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-xs text-zinc-600">
          <div>
            Showing <strong className="text-zinc-900">{startIndex + 1}</strong>–
            <strong className="text-zinc-900">
              {Math.min(startIndex + PAGE_SIZE, filtered.length)}
            </strong>{' '}
            of <strong className="text-zinc-900">{filtered.length}</strong> members
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              ← Prev
            </button>

            <span className="px-2 font-semibold text-zinc-800">
              Page {safePage} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-xs text-zinc-500">
          No members match your current filters.
        </div>
      )}
    </div>
  );
}
