'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { BhutanLocationSelect, BhutanLocation } from '@/components/shared/BhutanLocationSelect';
import { FileUploadField } from '@/components/admin/FileUploadField';
import { registerMemberAction, RegisterMemberPayload } from '@/app/admin/members/new/actions';
import { updateMemberAction } from '@/app/admin/members/[id]/edit/actions';

interface MembershipType {
  id: string;
  code: string;
  name: string;
  requires_renewal: boolean;
}

interface MemberCategory {
  id: string;
  code: string;
  name: string;
}

interface FeeTier {
  id: string;
  category_id: string | null;
  designation: string;
  new_fee_btn: number;
  renewal_fee_btn: number;
}

interface Props {
  membershipTypes: MembershipType[];
  categories: MemberCategory[];
  feeTiers: FeeTier[];
  locations: BhutanLocation[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialData?: Record<string, any>;
}

export function MemberRegistrationForm({
  membershipTypes,
  categories,
  feeTiers,
  locations,
  initialData,
}: Props) {
  const router = useRouter();
  const today = new Date().toISOString().split('T')[0];
  const nextYear = new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0];

  const [fabId, setFabId] = useState(initialData?.fab_member_id || '');
  const [typeId, setTypeId] = useState(
    initialData?.membership_type_id || membershipTypes[1]?.id || membershipTypes[0]?.id || ''
  );
  const [categoryId, setCategoryId] = useState(
    initialData?.member_category_id || categories[1]?.id || categories[0]?.id || ''
  );
  const [tierId, setTierId] = useState(initialData?.primary_fee_tier_id || '');
  const [secondaryTiers] = useState<string[]>([]);
  const [status, setStatus] = useState<'active' | 'inactive' | 'suspended' | 'resigned' | 'deceased'>(
    initialData?.status || 'active'
  );
  const [joinedDate, setJoinedDate] = useState(initialData?.joined_date || today);
  const [expiryDate, setExpiryDate] = useState(initialData?.expiry_date || nextYear);

  const [fullName, setFullName] = useState(initialData?.full_name || '');
  const [stageName, setStageName] = useState(initialData?.stage_name || '');
  const [cidNumber, setCidNumber] = useState(initialData?.cid_number || '');
  const [dob, setDob] = useState(initialData?.date_of_birth || '');
  const [gender, setGender] = useState(initialData?.gender || 'Male');
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [publicEmail, setPublicEmail] = useState(initialData?.public_email || '');

  const [permDz, setPermDz] = useState(initialData?.permanent_dzongkhag || '');
  const [permGw, setPermGw] = useState(initialData?.permanent_gewog || '');
  const [permVl, setPermVl] = useState(initialData?.permanent_village || '');
  const [sameAddress, setSameAddress] = useState(false);
  const [presDz, setPresDz] = useState(initialData?.present_dzongkhag || '');
  const [presGw, setPresGw] = useState(initialData?.present_gewog || '');
  const [presVl, setPresVl] = useState(initialData?.present_village || '');

  const [isPro, setIsPro] = useState(initialData?.is_film_professional ?? true);
  const [education, setEducation] = useState(initialData?.education_level || '');
  const [experience, setExperience] = useState(initialData?.professional_experience || '');
  const [bio, setBio] = useState(initialData?.bio_summary || '');
  const [awardsWon] = useState(initialData?.awards_won || '');
  const [companyName, setCompanyName] = useState(initialData?.company_name || '');
  const [bicmaNo, setBicmaNo] = useState(initialData?.bicma_license_no || '');
  const [socials] = useState(
    initialData?.social_links || { facebook: '', youtube: '', tiktok: '', twitter: '' }
  );

  const [paymentMode, setPaymentMode] = useState(initialData?.payment_mode || 'monthly_debit');
  const [txnId, setTxnId] = useState(initialData?.payment_txn_id || '');
  const [photoUrl, setPhotoUrl] = useState(initialData?.passport_photo_url || '');
  const [mandateUrl, setMandateUrl] = useState(initialData?.debit_mandate_url || '');
  const [receiptUrl, setReceiptUrl] = useState(initialData?.payment_receipt_url || '');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const selectedType = useMemo(
    () => membershipTypes.find((t) => t.id === typeId),
    [membershipTypes, typeId]
  );
  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === categoryId),
    [categories, categoryId]
  );
  const filteredTiers = useMemo(
    () => feeTiers.filter((t) => t.category_id === categoryId),
    [feeTiers, categoryId]
  );
  const activeTier = useMemo(
    () => feeTiers.find((t) => t.id === tierId) || filteredTiers[0],
    [feeTiers, tierId, filteredTiers]
  );

  const feeAmount = Number(activeTier?.new_fee_btn ?? 0);
  const isCompanyCategory = selectedCategory?.code === 'producers_companies';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTier) return;
    setSubmitting(true);
    setErrorMsg('');

    const payload: RegisterMemberPayload = {
      fab_member_id: fabId,
      membership_type_id: typeId,
      member_category_id: categoryId,
      member_group_code: selectedCategory?.code || 'film_workers',
      primary_fee_tier_id: activeTier.id,
      professional_category: activeTier.designation,
      secondary_tier_ids: secondaryTiers,
      full_name: fullName,
      stage_name: stageName,
      cid_number: cidNumber,
      phone,
      email,
      public_email: publicEmail,
      date_of_birth: dob,
      gender,
      permanent_dzongkhag: permDz,
      permanent_gewog: permGw,
      permanent_village: permVl,
      present_dzongkhag: sameAddress ? permDz : presDz,
      present_gewog: sameAddress ? permGw : presGw,
      present_village: sameAddress ? permVl : presVl,
      education_level: education,
      professional_experience: experience,
      bio_summary: bio,
      awards_won: awardsWon,
      social_links: socials,
      is_film_professional: isPro,
      status,
      joined_date: joinedDate,
      expiry_date: selectedType?.requires_renewal ? expiryDate : null,
      passport_photo_url: photoUrl,
      application_fee_btn: feeAmount,
      payment_mode: paymentMode,
      payment_txn_id: txnId,
      payment_receipt_url: receiptUrl,
      debit_mandate_url: mandateUrl,
      company_name: isCompanyCategory ? companyName : undefined,
      bicma_license_no: isCompanyCategory ? bicmaNo : undefined,
    };

    const res = initialData?.id
      ? await updateMemberAction(initialData.id, payload)
      : await registerMemberAction(payload);

    setSubmitting(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    router.push('/admin/members');
    router.refresh();
  }
  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-24">
      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-zinc-900">1. Membership Classification</h3>
          <span className="rounded-lg bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900 ring-1 ring-amber-200">
            Registration Fee: Nu. {feeAmount.toLocaleString()}
          </span>
        </div>

        <label className="mb-1.5 block text-xs font-medium text-zinc-700">
          Primary Membership Type *
        </label>
        <div className="mb-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {membershipTypes.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTypeId(t.id)}
              className={`rounded-xl border p-3 text-left transition-all ${
                typeId === t.id
                  ? 'border-amber-600 bg-amber-50/70 ring-1 ring-amber-600'
                  : 'border-zinc-200 hover:border-zinc-300'
              }`}
            >
              <div className="text-sm font-bold text-zinc-900">{t.name}</div>
              <div className="mt-0.5 text-[11px] text-zinc-500">
                {t.requires_renewal ? 'Annual Renewal' : 'Lifetime • No Expiry'}
              </div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-zinc-700">
              Broad Category (4 Groups) *
            </label>
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setTierId('');
              }}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-zinc-700">
              Primary Designation (26 Roles) *
            </label>
            <select
              value={activeTier?.id || ''}
              onChange={(e) => setTierId(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            >
              {filteredTiers.map((ft) => (
                <option key={ft.id} value={ft.id}>
                  {ft.designation}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">
              FAB ID (Auto FAB01+ if blank)
            </label>
            <input
              type="text"
              value={fabId}
              onChange={(e) => setFabId(e.target.value.toUpperCase())}
              placeholder="Auto (e.g. FAB01)"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Status *</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as typeof status)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
              <option value="resigned">Resigned</option>
              <option value="deceased">Deceased</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Joined Date *</label>
            <input
              type="date"
              required
              value={joinedDate}
              onChange={(e) => setJoinedDate(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
          </div>

          {selectedType?.requires_renewal && (
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Expiry Date *</label>
              <input
                type="date"
                required
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>
          )}
        </div>
        {isCompanyCategory && (
          <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl bg-zinc-50 p-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Production Company Name *
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. KRD Films"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                BICMA License No. (Optional)
              </label>
              <input
                type="text"
                value={bicmaNo}
                onChange={(e) => setBicmaNo(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs sm:p-6">
        <h3 className="text-base font-bold text-zinc-900">2. Personal Identity & Bhutan Address</h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Full Name (CID) *</label>
            <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Stage / Screen Name</label>
            <input type="text" value={stageName} onChange={(e) => setStageName(e.target.value)}
              placeholder="e.g. KRD, Tandin B" className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">CID Number (11 Digits)</label>
            <input type="text" maxLength={11} value={cidNumber} onChange={(e) => setCidNumber(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Date of Birth</label>
            <input type="date" value={dob} onChange={(e) => setDob(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Gender</label>
            <select value={gender} onChange={(e) => setGender(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Mobile Phone *</label>
            <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)}
              placeholder="17XXXXXX" className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Private Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Public Directory Email</label>
            <input type="email" value={publicEmail} onChange={(e) => setPublicEmail(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </div>
        </div>

        <div className="border-t border-zinc-100 pt-4">
          <BhutanLocationSelect
            labelPrefix="Permanent"
            locations={locations}
            dzongkhag={permDz}
            gewog={permGw}
            village={permVl}
            onDzongkhagChange={setPermDz}
            onGewogChange={setPermGw}
            onVillageChange={setPermVl}
          />
        </div>


        <div className="space-y-3 border-t border-zinc-100 pt-4">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700">
            <input
              type="checkbox"
              checked={sameAddress}
              onChange={(e) => setSameAddress(e.target.checked)}
              className="rounded border-zinc-300"
            />
            Present address is the same as Permanent address
          </label>

          {!sameAddress && (
            <BhutanLocationSelect
              labelPrefix="Present"
              locations={locations}
              dzongkhag={presDz}
              gewog={presGw}
              village={presVl}
              onDzongkhagChange={setPresDz}
              onGewogChange={setPresGw}
              onVillageChange={setPresVl}
            />
          )}
        </div>
      </section>
      <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-zinc-900">3. Public BMDB Profile & Documents</h3>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700">
            <input
              type="checkbox"
              checked={isPro}
              onChange={(e) => setIsPro(e.target.checked)}
              className="rounded border-zinc-300"
            />
            Publish to Public BMDB Directory
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Education Level</label>
            <input type="text" value={education} onChange={(e) => setEducation(e.target.value)}
              placeholder="e.g. BA in Arts" className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Experience (Years)</label>
            <input type="text" value={experience} onChange={(e) => setExperience(e.target.value)}
              placeholder="e.g. 10" className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">Biography Summary</label>
          <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Payment Mode</label>
            <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm">
              <option value="monthly_debit">Monthly Bank Debit Mandate</option>
              <option value="mbob">mBoB / Mobile Banking</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cash">Cash</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Transaction / Reference ID</label>
            <input type="text" value={txnId} onChange={(e) => setTxnId(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
          <FileUploadField
            label="Passport Photo"
            folder="members"
            accept="image/*"
            value={photoUrl}
            onUploaded={setPhotoUrl}
            hint="JPG/PNG headshot"
          />
          <FileUploadField
            label="Debit Mandate Upload"
            folder="mandates"
            accept="image/*,.pdf"
            value={mandateUrl}
            onUploaded={setMandateUrl}
            hint="Signed bank mandate"
          />
          <FileUploadField
            label="Payment Receipt Upload"
            folder="receipts"
            accept="image/*,.pdf"
            value={receiptUrl}
            onUploaded={setReceiptUrl}
            hint="mBoB or bank slip"
          />
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur-xs lg:left-64">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div className="text-xs text-zinc-600 sm:text-sm">
            Fee Due: <strong className="text-zinc-900">Nu. {feeAmount.toLocaleString()}</strong>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-800 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : initialData?.id ? 'Update Member' : 'Save & Register Member'}
          </button>
        </div>
      </div>
    </form>
  );
}
