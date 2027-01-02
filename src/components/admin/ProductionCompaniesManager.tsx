'use client';

import { useState, useMemo, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { FileUploadField } from '@/components/admin/FileUploadField';
import {
  saveProductionCompanyAction,
  deleteProductionCompanyAction,
} from '@/app/admin/production-companies/actions';

export interface ProductionCompanyRecord {
  id: string;
  owner_member_id: string | null;
  company_name: string;
  bicma_license_no: string | null;
  office_dzongkhag: string | null;
  office_address: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  logo_url: string | null;
  is_active: boolean;
  members?:
    | {
        id: string;
        fab_member_id: string | null;
        full_name: string;
        professional_category: string | null;
        phone: string | null;
      }
    | {
        id: string;
        fab_member_id: string | null;
        full_name: string;
        professional_category: string | null;
        phone: string | null;
      }[]
    | null;
  films?: { id: string; title: string; release_year: number }[];
}

interface MemberOption {
  id: string;
  fab_member_id: string | null;
  full_name: string;
  professional_category: string | null;
  phone: string | null;
  email: string | null;
}

interface Props {
  initialCompanies: ProductionCompanyRecord[];
  members: MemberOption[];
  dzongkhags: string[];
}

function getProducer(c: ProductionCompanyRecord) {
  if (!c.members) return null;
  return Array.isArray(c.members) ? c.members[0] || null : c.members;
}

export function ProductionCompaniesManager({
  initialCompanies,
  members,
  dzongkhags,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState('');
  const [producerSearch, setProducerSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [companyName, setCompanyName] = useState('');
  const [ownerMemberId, setOwnerMemberId] = useState('');
  const [bicmaLicenseNo, setBicmaLicenseNo] = useState('');
  const [officeDzongkhag, setOfficeDzongkhag] = useState('');
  const [officeAddress, setOfficeAddress] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const filteredCompanies = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return initialCompanies;
    return initialCompanies.filter((c) => {
      const producer = getProducer(c);
      return (
        c.company_name.toLowerCase().includes(q) ||
        c.bicma_license_no?.toLowerCase().includes(q) ||
        c.office_dzongkhag?.toLowerCase().includes(q) ||
        producer?.full_name.toLowerCase().includes(q) ||
        producer?.fab_member_id?.toLowerCase().includes(q)
      );
    });
  }, [initialCompanies, search]);

  const filteredMemberOptions = useMemo(() => {
    const q = producerSearch.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.full_name.toLowerCase().includes(q) ||
        m.fab_member_id?.toLowerCase().includes(q) ||
        m.professional_category?.toLowerCase().includes(q)
    );
  }, [members, producerSearch]);

  function openNew() {
    setEditingId(null);
    setCompanyName('');
    setOwnerMemberId('');
    setProducerSearch('');
    setBicmaLicenseNo('');
    setOfficeDzongkhag('Thimphu');
    setOfficeAddress('');
    setContactPhone('');
    setContactEmail('');
    setLogoUrl('');
    setIsActive(true);
    setErrorMsg('');
    setShowForm(true);
  }

  function openEdit(c: ProductionCompanyRecord) {
    setEditingId(c.id);
    setCompanyName(c.company_name);
    setOwnerMemberId(c.owner_member_id || '');
    setProducerSearch('');
    setBicmaLicenseNo(c.bicma_license_no || '');
    setOfficeDzongkhag(c.office_dzongkhag || '');
    setOfficeAddress(c.office_address || '');
    setContactPhone(c.contact_phone || '');
    setContactEmail(c.contact_email || '');
    setLogoUrl(c.logo_url || '');
    setIsActive(Boolean(c.is_active));
    setErrorMsg('');
    setShowForm(true);
  }

  function handleProducerSelect(memberId: string) {
    setOwnerMemberId(memberId);
    const found = members.find((m) => m.id === memberId);
    if (found) {
      if (!contactPhone && found.phone) setContactPhone(found.phone);
      if (!contactEmail && found.email) setContactEmail(found.email);
    }
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');

    startTransition(async () => {
      const res = await saveProductionCompanyAction(
        {
          company_name: companyName,
          owner_member_id: ownerMemberId || null,
          bicma_license_no: bicmaLicenseNo,
          office_dzongkhag: officeDzongkhag,
          office_address: officeAddress,
          contact_phone: contactPhone,
          contact_email: contactEmail,
          logo_url: logoUrl,
          is_active: isActive,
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

  function handleDelete(id: string, name: string) {
    if (!window.confirm(`Delete production house "${name}"?`)) return;
    startTransition(async () => {
      await deleteProductionCompanyAction(id);
      router.refresh();
    });
  }
  return (
    <div className="space-y-4">
      {/* Search & Add Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-3 shadow-2xs">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search production house, BICMA license, Dzongkhag, or Producer name/ID..."
          className="min-w-[240px] flex-1 rounded-xl border border-zinc-300 px-3 py-1.5 text-xs focus:border-amber-600 focus:outline-none"
        />

        <button
          type="button"
          onClick={openNew}
          className="rounded-xl bg-amber-700 px-4 py-2 text-xs font-bold text-white hover:bg-amber-800"
        >
          + Add Production House
        </button>
      </div>

      {/* Add / Edit Production Company Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-amber-300 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <h3 className="text-sm font-bold text-[#2C1A12]">
              {editingId
                ? `Edit Production House: ${companyName}`
                : 'Register New Bhutanese Production House'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs font-bold text-zinc-500 hover:text-zinc-900"
            >
              Cancel ✕
            </button>
          </div>

          {errorMsg && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Production Company Name *
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g., Tshering Films Production"
                className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                BICMA License No.
              </label>
              <input
                type="text"
                value={bicmaLicenseNo}
                onChange={(e) => setBicmaLicenseNo(e.target.value)}
                placeholder="Optional license #"
                className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-mono"
              />
            </div>

            {/* Producer / Owner Member Selector */}
            <div className="sm:col-span-2 lg:col-span-3 rounded-xl border border-amber-200/80 bg-amber-50/40 p-3">
              <label className="mb-1 block text-xs font-bold text-[#2C1A12]">
                Linked Producer / Owner (Must be a Registered FAB Member)
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={producerSearch}
                  onChange={(e) => setProducerSearch(e.target.value)}
                  placeholder="Quick filter members by name or FAB ID..."
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs"
                />
                <select
                  value={ownerMemberId}
                  onChange={(e) => handleProducerSelect(e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-900"
                >
                  <option value="">-- Select Registered Member as Producer --</option>
                  {filteredMemberOptions.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fab_member_id ? `${m.fab_member_id} — ` : ''}
                      {m.full_name}
                      {m.professional_category ? ` (${m.professional_category})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Office Dzongkhag
              </label>
              <select
                value={officeDzongkhag}
                onChange={(e) => setOfficeDzongkhag(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
              >
                <option value="">Select Dzongkhag</option>
                {dzongkhags.map((dz) => (
                  <option key={dz} value={dz}>
                    {dz}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Contact Phone (Bhutan 17/77)
              </label>
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="17xxxxxx / 77xxxxxx"
                className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-mono"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Contact Email
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="company@example.com"
                className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Office Address / Street
              </label>
              <input
                type="text"
                value={officeAddress}
                onChange={(e) => setOfficeAddress(e.target.value)}
                placeholder="Thimphu / Norzin Lam..."
                className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-xs"
              />
            </div>

            <FileUploadField
              label="Company Logo (Optional)"
              folder="members"
              accept="image/*"
              value={logoUrl}
              onUploaded={setLogoUrl}
            />

          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-zinc-800">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 text-emerald-600"
              />
              <span>Active Production House</span>
            </label>

            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-amber-700 px-5 py-2 text-xs font-bold text-white hover:bg-amber-800 disabled:opacity-50"
            >
              {isPending ? 'Saving...' : 'Save Production House'}
            </button>
          </div>
        </form>
      )}

      {/* Production Houses Grid */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
        {filteredCompanies.map((c) => {
          const producer = getProducer(c);
          const filmCount = c.films?.length || 0;

          return (
            <div
              key={c.id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs transition hover:border-amber-300"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    {c.logo_url ? (
                      <img
                        src={c.logo_url}
                        alt={c.company_name}
                        className="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-zinc-200"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#2C1A12] text-sm font-bold text-amber-300">
                        {c.company_name[0]}
                      </div>
                    )}
                    <div>
                      <h4 className="text-sm font-bold text-zinc-900">
                        {c.company_name}
                      </h4>
                      <p className="text-[11px] text-zinc-500">
                        {c.office_dzongkhag || 'Bhutan'}
                        {c.bicma_license_no
                          ? ` • License: ${c.bicma_license_no}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      c.is_active
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : 'bg-zinc-100 text-zinc-500'
                    }`}
                  >
                    {c.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                   {/* Linked Producer Badge */}
                <div className="mt-3 rounded-xl border border-amber-200/70 bg-amber-50/60 px-3 py-2 text-xs">
                  <span className="font-semibold text-zinc-600">Producer: </span>
                  {producer ? (
                    <span className="font-bold text-[#2C1A12]">
                      {producer.full_name}
                      {producer.fab_member_id
                        ? ` (${producer.fab_member_id})`
                        : ''}
                    </span>
                  ) : (
                    <span className="italic text-zinc-400">
                      Not linked to a member yet
                    </span>
                  )}
                </div>

                {filmCount > 0 && (
                  <p className="mt-2 line-clamp-1 text-[11px] font-medium text-sky-800">
                    🎬 {filmCount} {filmCount === 1 ? 'film' : 'films'}:{' '}
                    {c.films!.map((f) => f.title).join(', ')}
                  </p>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-xs">
                <span className="truncate text-[11px] text-zinc-400">
                  {c.contact_phone || c.contact_email || 'No contact info'}
                </span>
                <div className="shrink-0 space-x-2.5">
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    className="font-bold text-amber-800 hover:text-amber-600"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id, c.company_name)}
                    className="font-bold text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredCompanies.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-xs text-zinc-500">
          No production houses found. Click <strong>+ Add Production House</strong> to register one.
        </div>
      )}
    </div>
  );
}
