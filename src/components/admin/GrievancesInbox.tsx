'use client';

import { useState, useMemo, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  updateGrievanceStatusAction,
  deleteGrievanceAction,
} from '@/app/admin/grievances/actions';

export interface GrievanceRecord {
  id: string;
  source_table: 'member_grievances' | 'grievances';
  fab_member_id: string | null;
  full_name: string;
  cid_number: string | null;
  phone: string;
  email: string | null;
  grievance_type: string;
  subject: string;
  details: string;
  status: string;
  created_at: string;
}

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  under_review: 'bg-sky-50 text-sky-700 ring-sky-200',
  resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  closed: 'bg-zinc-100 text-zinc-600 ring-zinc-300',
};

export function GrievancesInbox({
  initialItems,
}: {
  initialItems: GrievanceRecord[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [items, setItems] = useState<GrievanceRecord[]>(initialItems);
  const [statusTab, setStatusTab] = useState('all');
  const [search, setSearch] = useState('');

  const counts = useMemo(() => {
    return {
      all: items.length,
      pending: items.filter((i) => i.status === 'pending' || i.status === 'open').length,
      under_review: items.filter((i) => i.status === 'under_review').length,
      resolved: items.filter((i) => i.status === 'resolved' || i.status === 'closed').length,
    };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (
        statusTab === 'pending' &&
        item.status !== 'pending' &&
        item.status !== 'open'
      ) {
        return false;
      }
      if (statusTab === 'under_review' && item.status !== 'under_review') {
        return false;
      }
      if (
        statusTab === 'resolved' &&
        item.status !== 'resolved' &&
        item.status !== 'closed'
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.full_name.toLowerCase().includes(q) ||
        item.fab_member_id?.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.grievance_type.toLowerCase().includes(q) ||
        item.phone.includes(q)
      );
    });
  }, [items, statusTab, search]);

  function handleStatusChange(item: GrievanceRecord, nextStatus: string) {
    setItems((prev) =>
      prev.map((row) =>
        row.id === item.id ? { ...row, status: nextStatus } : row
      )
    );
    startTransition(async () => {
      await updateGrievanceStatusAction(item.id, item.source_table, nextStatus);
      router.refresh();
    });
  }

  function handleDelete(item: GrievanceRecord) {
    if (!window.confirm(`Delete grievance from ${item.full_name}?`)) return;
    setItems((prev) => prev.filter((row) => row.id !== item.id));
    startTransition(async () => {
      await deleteGrievanceAction(item.id, item.source_table);
      router.refresh();
    });
  }
  return (
    <div className="space-y-4">
      {/* Status Tabs & Search Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'all', label: `All Cases (${counts.all})` },
            { key: 'pending', label: `Pending (${counts.pending})` },
            {
              key: 'under_review',
              label: `Under Review (${counts.under_review})`,
            },
            { key: 'resolved', label: `Resolved (${counts.resolved})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusTab(tab.key)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                statusTab === tab.key
                  ? 'bg-[#2C1A12] text-amber-300'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search complainant, FAB ID, phone, or subject..."
          className="w-full rounded-xl border border-zinc-300 px-3 py-1.5 text-xs focus:border-amber-600 focus:outline-none sm:w-72"
        />
      </div>

      {/* Grievance Cases List */}
      <div className="space-y-3">
        {filtered.map((item) => {
          const cleanPhone = (item.phone || '').replace(/\D/g, '');
          const waPhone =
            cleanPhone.length === 8 ? `975${cleanPhone}` : cleanPhone;

          return (
            <div
              key={item.id}
              className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs transition hover:border-amber-300"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-100 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900">
                      {item.grievance_type}
                    </span>
                    {item.fab_member_id && (
                      <span className="font-mono text-xs font-bold text-[#2C1A12]">
                        {item.fab_member_id}
                      </span>
                    )}
                    <span className="text-[11px] text-zinc-400">
                      {new Date(item.created_at).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <h3 className="mt-1 text-sm font-bold text-zinc-900 sm:text-base">
                    {item.subject}
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Submitted by{' '}
                    <strong className="text-zinc-800">{item.full_name}</strong>
                    {item.cid_number ? ` • CID: ${item.cid_number}` : ''}
                    {item.phone ? ` • Tel: ${item.phone}` : ''}
                    {item.email ? ` • ${item.email}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    disabled={isPending}
                    value={item.status}
                    onChange={(e) => handleStatusChange(item, e.target.value)}
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${
                      STATUS_STYLES[item.status] || STATUS_STYLES.pending
                    }`}
                  >
                    <option value="pending">Pending</option>
                    <option value="under_review">Under Review</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>

                  {waPhone && (
                    <a
                      href={`https://wa.me{waPhone}?text=${encodeURIComponent(
                        `Kuzuzangpo ${item.full_name}, regarding your FAB grievance "${item.subject}": `
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      WhatsApp &nearr;
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700 hover:bg-red-100"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-zinc-700 sm:text-sm">
                          {item.details}
              </p>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center text-xs text-zinc-500">
          No grievance cases match your current filter.
        </div>
      )}
    </div>
  );
}