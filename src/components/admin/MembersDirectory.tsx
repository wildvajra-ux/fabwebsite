'use client';

import { useState, useMemo, useTransition, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  updateMemberStatusAction,
  deleteMemberAction,
  markMemberReviewedAction,
  activateMemberAction,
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
  admin_notes?: string | null;
  membership_type_id: string | null;
  member_category_id: string | null;
  membership_types: { name: string; code: string } | null;
  member_categories: { name: string; code: string } | null;
}

interface Props {
  initialMembers: MemberRow[];
  membershipTypes: { id: string; name: string; code: string }[];
  categories: { id: string; name: string; code: string }[];
}

const STATUS_BADGE: Record<MemberStatus, string> = {
  registered: 'bg-amber-50 text-amber-800 ring-amber-200',
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  suspended: 'bg-red-50 text-red-700 ring-red-200',
  resigned: 'bg-zinc-100 text-zinc-700 ring-zinc-300',
  deceased: 'bg-zinc-200 text-zinc-800 ring-zinc-400',
};

const PAGE_SIZE = 15;

export function MembersDirectory({ initialMembers, membershipTypes, categories }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reviewOnlyParam = searchParams.get('review') === '1';

  const [members, setMembers] = useState<MemberRow[]>(initialMembers);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showReviewPanel, setShowReviewPanel] = useState(reviewOnlyParam);
  const [currentPage, setCurrentPage] = useState(1);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (reviewOnlyParam) {
      setShowReviewPanel(true);
    }
  }, [reviewOnlyParam]);

  useEffect(() => {
    setCurrentPage(1);
  }, [query, typeFilter, catFilter, statusFilter]);

  const pendingReviewMembers = useMemo(
    () => members.filter((m) => m.admin_notes?.startsWith('Online ')),
    [members]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const selectedCat = categories.find((c) => c.id === catFilter);
    return members.filter((m) => {
      if (typeFilter && m.membership_type_id !== typeFilter) return false;
      if (catFilter) {
        const matchesId = m.member_category_id === catFilter;
        const matchesCode =
          selectedCat &&
          m.member_categories?.code?.toLowerCase() ===
            selectedCat.code.toLowerCase();
        if (!matchesId && !matchesCode) return false;
      }
      if (statusFilter && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.fab_member_id?.toLowerCase().includes(q) ||
        m.full_name.toLowerCase().includes(q) ||
        m.stage_name?.toLowerCase().includes(q) ||
        m.cid_number?.includes(q) ||
        m.phone?.includes(q)
      );
    });
  }, [members, categories, query, typeFilter, catFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginated = useMemo(
    () => filtered.slice(startIndex, startIndex + PAGE_SIZE),
    [filtered, startIndex]
  );

  function handleStatusChange(id: string, nextStatus: MemberStatus) {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, status: nextStatus } : m)));
    startTransition(async () => {
      await updateMemberStatusAction(id, nextStatus);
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

  function handleMarkReviewed(id: string) {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, admin_notes: 'Reviewed by Admin' } : m))
    );
    startTransition(async () => {
      await markMemberReviewedAction(id);
      window.dispatchEvent(new Event('member-reviewed'));
      router.refresh();
    });
  }
  return (
    <div className="space-y-4">
      {/* Alert Banner / Toggle when online updates exist */}
      {pendingReviewMembers.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50/70 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">
              {pendingReviewMembers.length} New
            </span>
            <span className="font-semibold text-zinc-900">
              Members updated or submitted their profile online and await activation.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowReviewPanel((prev) => !prev)}
            className="rounded-lg border border-red-300 bg-white px-3 py-1 font-bold text-red-700 transition hover:bg-red-100"
          >
            {showReviewPanel ? 'Hide Review List' : 'Open Review List'}
          </button>
        </div>
      )}

      {/* Separate Review List for Members Who Updated / Registered Online */}
      {showReviewPanel && pendingReviewMembers.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-amber-300 bg-amber-50/50 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-100/70 px-4 py-2.5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-950">
                Profile Updates &amp; New Registrations Awaiting Activation ({pendingReviewMembers.length})
              </h3>
              <p className="text-[11px] text-amber-900">
                Inspect their submitted details or switch their status from Registered / Inactive to Active.
              </p>
            </div>
            {reviewOnlyParam && (
              <Link
                href="/admin/members"
                onClick={() => setShowReviewPanel(false)}
                className="text-[11px] font-bold text-amber-900 underline hover:text-amber-700"
              >
                Close Alert View
              </Link>
            )}
          </div>

          <div className="overflow-x-auto bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-[10px] font-semibold uppercase text-zinc-500">
                <tr>
                  <th className="px-3.5 py-2">FAB ID</th>
                  <th className="px-3.5 py-2">Member</th>
                  <th className="px-3.5 py-2">Update Type</th>
                  <th className="px-3.5 py-2">Current Status</th>
                  <th className="px-3.5 py-2 text-right">Admin Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {pendingReviewMembers.map((m) => (
                  <tr key={m.id} className="hover:bg-amber-50/40">
                    <td className="px-3.5 py-2.5 font-mono font-bold text-amber-800">
                      {m.fab_member_id || 'Pending ID'}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <div className="font-semibold text-zinc-900">{m.full_name}</div>
                      <div className="text-[11px] text-zinc-500">
                        {m.professional_category || '—'} • CID: {m.cid_number || '—'} • {m.phone || '—'}
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                        {m.admin_notes}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                          STATUS_BADGE[m.status] || STATUS_BADGE.registered
                        }`}
                      >
                        {m.status === 'registered' ? 'Registered / Inactive' : m.status}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-right space-x-2">
                      <Link
                        href={`/admin/members/${m.id}/edit`}
                        className="inline-block rounded border border-zinc-300 bg-white px-2.5 py-1 font-semibold text-zinc-700 hover:bg-zinc-50"
                      >
                        Review Details
                      </Link>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleActivate(m.id)}
                        className="rounded bg-emerald-600 px-2.5 py-1 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        Activate (Set Active)
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleMarkReviewed(m.id)}
                        className="rounded border border-zinc-200 bg-zinc-50 px-2 py-1 font-semibold text-zinc-600 hover:bg-zinc-100 disabled:opacity-50"
                      >
                        Keep Registered
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Compact Filter Bar */}
      <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-zinc-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search FAB01, name, CID, phone..."
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs focus:border-amber-600 focus:outline-none lg:col-span-2"
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
        >
          <option value="">All 3 Types</option>
          {membershipTypes.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
        >
          <option value="">All 4 Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
        >
          <option value="">All Statuses</option>
          <option value="registered">Registered / Inactive</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="resigned">Resigned</option>
          <option value="deceased">Deceased</option>
        </select>
      </div>
      {/* Desktop Compact Table */}
      <div className="hidden overflow-hidden rounded-xl border border-zinc-200 bg-white md:block">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold uppercase text-zinc-500">
            <tr>
              <th className="px-3.5 py-2.5">FAB ID</th>
              <th className="px-3.5 py-2.5">Member</th>
              <th className="px-3.5 py-2.5">Type &amp; Category</th>
              <th className="px-3.5 py-2.5">Designation</th>
              <th className="px-3.5 py-2.5">Status</th>
              <th className="px-3.5 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {paginated.map((m) => {
              const normalizedStatus: MemberStatus =
                (m.status as string) === 'inactive' ? 'registered' : m.status;
              return (
                <tr key={m.id} className="hover:bg-zinc-50/80">
                  <td className="px-3.5 py-2.5 font-mono font-bold text-amber-800">
                    {m.fab_member_id || '—'}
                  </td>
                  <td className="px-3.5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      {m.passport_photo_url ? (
                        <img src={m.passport_photo_url} alt="" className="h-8 w-8 rounded-full object-cover" />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-200 font-bold text-zinc-600">
                          {m.full_name[0]}
                        </div>
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 font-semibold text-zinc-900">
                          <span>{m.full_name}</span>
                          {m.admin_notes?.startsWith('Online ') && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900 ring-1 ring-amber-300">
                              {m.admin_notes.includes('Update') ? 'Updated Online' : 'New Online'}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-zinc-500">{m.phone || m.cid_number || '—'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3.5 py-2.5">
                    <div className="font-medium text-zinc-800">{m.membership_types?.name || '—'}</div>
                    <div className="text-[11px] text-zinc-500">{m.member_categories?.name || '—'}</div>
                  </td>
                  <td className="px-3.5 py-2.5 text-zinc-700">{m.professional_category || '—'}</td>
                  <td className="px-3.5 py-2.5">
                    <select
                      disabled={isPending}
                      value={normalizedStatus}
                      onChange={(e) => handleStatusChange(m.id, e.target.value as MemberStatus)}
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                        STATUS_BADGE[normalizedStatus] || STATUS_BADGE.registered
                      }`}
                    >
                      <option value="registered">Registered / Inactive</option>
                      <option value="active">Active</option>
                      <option value="suspended">Suspended</option>
                      <option value="resigned">Resigned</option>
                      <option value="deceased">Deceased</option>
                    </select>
                  </td>
                  <td className="px-3.5 py-2.5 text-right space-x-2">
                    {m.admin_notes?.startsWith('Online ') && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleActivate(m.id)}
                        className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-100"
                      >
                        Activate
                      </button>
                    )}
                    <Link href={`/admin/members/${m.id}/edit`} className="font-semibold text-zinc-700 hover:text-amber-700">
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(m.id, m.full_name, m.fab_member_id)}
                      className="font-semibold text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {/* Mobile Compact Cards */}
      <div className="space-y-2.5 md:hidden">
        {paginated.map((m) => {
          const normalizedStatus: MemberStatus =
            (m.status as string) === 'inactive' ? 'registered' : m.status;
          return (
            <div key={m.id} className="rounded-xl border border-zinc-200 bg-white p-3.5 shadow-2xs">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {m.passport_photo_url ? (
                    <img src={m.passport_photo_url} alt="" className="h-9 w-9 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-200 text-xs font-bold">
                      {m.full_name[0]}
                    </div>
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[11px] font-bold text-amber-800">
                        {m.fab_member_id || '—'}
                      </span>
                      {m.admin_notes?.startsWith('Online ') && (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900 ring-1 ring-amber-300">
                          {m.admin_notes.includes('Update') ? 'Updated Online' : 'New Online'}
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-zinc-900">{m.full_name}</h4>
                    <p className="text-[11px] text-zinc-500">{m.professional_category} • {m.membership_types?.name}</p>
                  </div>
                </div>
                <select
                  value={normalizedStatus}
                  onChange={(e) => handleStatusChange(m.id, e.target.value as MemberStatus)}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${
                    STATUS_BADGE[normalizedStatus] || STATUS_BADGE.registered
                  }`}
                >
                  <option value="registered">Registered / Inactive</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="resigned">Resigned</option>
                  <option value="deceased">Deceased</option>
                </select>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-xs">
                <span className="text-zinc-500">{m.phone || 'No phone'}</span>
                <div className="space-x-3">
                  {m.admin_notes?.startsWith('Online ') && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleActivate(m.id)}
                      className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 ring-1 ring-emerald-200"
                    >
                      Activate
                    </button>
                  )}
                  <Link href={`/admin/members/${m.id}/edit`} className="font-semibold text-amber-800">Edit</Link>
                  <button type="button" onClick={() => handleDelete(m.id, m.full_name, m.fab_member_id)} className="font-semibold text-red-600">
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
