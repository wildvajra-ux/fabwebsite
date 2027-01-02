'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { BhutanLocation } from '@/components/shared/BhutanLocationSelect';
import { FileUploadField } from '@/components/admin/FileUploadField';
import {
  registerMemberAction,
  RegisterMemberPayload,
} from '@/app/admin/members/new/actions';
import { updateMemberAction } from '@/app/admin/members/[id]/edit/actions';
import {
  validateBhutanCid,
  validateBhutanPhone,
  validateEmail,
  validateAllSocialLinks,
} from '@/lib/validation';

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
  const nextYear = new Date(Date.now() + 365 * 86400000)
    .toISOString()
    .split('T')[0];

  const [fabId, setFabId] = useState(initialData?.fab_member_id || '');
  const [typeId, setTypeId] = useState(
    initialData?.membership_type_id ||
      membershipTypes[1]?.id ||
      membershipTypes[0]?.id ||
      ''
  );
  const [categoryId, setCategoryId] = useState(
    initialData?.member_category_id ||
      categories[1]?.id ||
      categories[0]?.id ||
      ''
  );
  const [tierId, setTierId] = useState(initialData?.primary_fee_tier_id || '');
  const [status, setStatus] = useState<
    'registered' | 'active' | 'suspended' | 'resigned' | 'deceased'
  >(
    initialData?.status === 'inactive'
      ? 'registered'
      : initialData?.status || 'registered'
  );
  const [joinedDate, setJoinedDate] = useState(
    initialData?.joined_date || today
  );
  const [expiryDate] = useState(initialData?.expiry_date || nextYear);

  const [fullName, setFullName] = useState(initialData?.full_name || '');
  const [stageName, setStageName] = useState(initialData?.stage_name || '');
  const [cidNumber, setCidNumber] = useState(initialData?.cid_number || '');
  const [dob, setDob] = useState(
    initialData?.date_of_birth
      ? String(initialData.date_of_birth).slice(0, 10)
      : ''
  );
  const [gender, setGender] = useState(initialData?.gender || 'Male');
  const [bloodGroup, setBloodGroup] = useState(initialData?.blood_group || '');
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [publicEmail] = useState(initialData?.public_email || '');

  const [permDz, setPermDz] = useState(initialData?.permanent_dzongkhag || '');
  const [permGw, setPermGw] = useState(initialData?.permanent_gewog || '');
  const [permVl, setPermVl] = useState(initialData?.permanent_village || '');
  const [sameAddress, setSameAddress] = useState(false);
  const [presDz, setPresDz] = useState(initialData?.present_dzongkhag || '');
  const [presGw, setPresGw] = useState(initialData?.present_gewog || '');
  const [presVl, setPresVl] = useState(initialData?.present_village || '');

  const [isPro, setIsPro] = useState(
    initialData?.is_film_professional ?? true
  );
  const [education, setEducation] = useState(
    initialData?.education_level || ''
  );
  const [experience, setExperience] = useState(
    initialData?.professional_experience || ''
  );
  const [bio, setBio] = useState(initialData?.bio_summary || '');
  const [reportedFilms, setReportedFilms] = useState(
    initialData?.reported_films || ''
  );
  const [awardsWon, setAwardsWon] = useState(initialData?.awards_won || '');
  const [companyName, setCompanyName] = useState(
    initialData?.company_name || ''
  );
  const [bicmaNo, setBicmaNo] = useState(
    initialData?.bicma_license_no || ''
  );
  const [youtubeUrl, setYoutubeUrl] = useState(
    initialData?.social_links?.youtube || ''
  );
  const [facebookUrl, setFacebookUrl] = useState(
    initialData?.social_links?.facebook || ''
  );
  const [tiktokUrl, setTiktokUrl] = useState(
    initialData?.social_links?.tiktok || ''
  );

  const [paymentMode, setPaymentMode] = useState(
    initialData?.payment_mode || 'monthly_debit'
  );
  const [txnId, setTxnId] = useState(initialData?.payment_txn_id || '');
  const [photoUrl, setPhotoUrl] = useState(
    initialData?.passport_photo_url || ''
  );
  const [mandateUrl] = useState(initialData?.debit_mandate_url || '');
  const [receiptUrl] = useState(initialData?.payment_receipt_url || '');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const dzongkhags = useMemo(
    () => Array.from(new Set(locations.map((l) => l.dzongkhag))).sort(),
    [locations]
  );
  const permGewogs = useMemo(
    () => locations.filter((l) => l.dzongkhag === permDz).map((l) => l.name),
    [locations, permDz]
  );
  const presGewogs = useMemo(
    () => locations.filter((l) => l.dzongkhag === presDz).map((l) => l.name),
    [locations, presDz]
  );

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

  const isProductionCompanyCraft = /production\s*company/i.test(
    activeTier?.designation || ''
  );

  const feeAmount = Number(activeTier?.new_fee_btn ?? 0);
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTier) return;
    setErrorMsg('');

    const cidErr = validateBhutanCid(cidNumber);
    if (cidErr) {
      setErrorMsg(cidErr);
      return;
    }

    const phoneErr = validateBhutanPhone(phone);
    if (phoneErr) {
      setErrorMsg(phoneErr);
      return;
    }

    const emailErr = validateEmail(email);
    if (emailErr) {
      setErrorMsg(emailErr);
      return;
    }

    const { cleaned: cleanedSocials, errors: socialErrs } =
      validateAllSocialLinks({
        youtube: youtubeUrl,
        facebook: facebookUrl,
        tiktok: tiktokUrl,
      });
    const firstSocialErr = Object.values(socialErrs)[0];
    if (firstSocialErr) {
      setErrorMsg(firstSocialErr);
      return;
    }

    if (isProductionCompanyCraft && !companyName.trim()) {
      setErrorMsg('Please enter the Production Company Name.');
      return;
    }

    setSubmitting(true);

    const payload: RegisterMemberPayload = {
      fab_member_id: fabId,
      membership_type_id: typeId,
      member_category_id: categoryId,
      member_group_code: selectedCategory?.code || 'film_workers',
      primary_fee_tier_id: activeTier.id,
      professional_category: activeTier.designation,
      secondary_tier_ids: [],
      full_name: fullName,
      stage_name: stageName,
      cid_number: cidNumber,
      phone,
      email,
      public_email: publicEmail || email,
      date_of_birth: dob,
      gender,
      blood_group: bloodGroup,
      permanent_dzongkhag: permDz,
      permanent_gewog: permGw,
      permanent_village: permVl,
      present_dzongkhag: sameAddress ? permDz : presDz,
      present_gewog: sameAddress ? permGw : presGw,
      present_village: sameAddress ? permVl : presVl,
      education_level: education,
      professional_experience: experience,
      bio_summary: bio,
      reported_films: reportedFilms,
      awards_won: awardsWon,
      social_links: cleanedSocials,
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
      company_name: isProductionCompanyCraft ? companyName.trim() : undefined,
      bicma_license_no: isProductionCompanyCraft ? bicmaNo.trim() || undefined : undefined,
    };

    const res = initialData?.id
      ? await updateMemberAction(initialData.id, payload)
      : await registerMemberAction(payload);

    if (res.error) {
      setSubmitting(false);
      setErrorMsg(res.error);
      return;
    }

    if (initialData?.id) {
      const { markMemberReviewedAction } = await import(
        '@/app/admin/members/actions'
      );
      await markMemberReviewedAction(initialData.id);
      window.dispatchEvent(new Event('member-reviewed'));
    }

    setSubmitting(false);
    router.push('/admin/members');
    router.refresh();
  }

  const inputCls =
    'w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-amber-600 focus:outline-none';
  const labelCls = 'mb-0.5 block text-[11px] font-bold text-zinc-700';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* CARD 1: PERSONAL & CONTACT */}
        <section className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs">
          <div className="flex items-center justify-between bg-[#2C1A12] px-4 py-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              1. Personal &amp; Contact
            </h3>
            <span className="text-[10px] font-bold text-amber-200">
              Fee: Nu. {feeAmount.toLocaleString()}
            </span>
          </div>

                    <div className="grid grid-cols-2 gap-2.5 p-4">
            <div>
              <label className={labelCls}>Legal Name (CID) *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Stage / Screen Name</label>
              <input
                type="text"
                value={stageName}
                onChange={(e) => setStageName(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>CID Number *</label>
              <input
                type="text"
                maxLength={11}
                value={cidNumber}
                onChange={(e) =>
                  setCidNumber(e.target.value.replace(/\D/g, ''))
                }
                className={`${inputCls} font-mono`}
              />
            </div>

            <div>
              <label className={labelCls}>Date of Birth</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Gender *</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className={inputCls}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className={labelCls}>Blood Group (Optional)</label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className={inputCls}
              >
                <option value="">Select (Optional)</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>

            <div>
              <label className={labelCls}>Mobile No. *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="17xxxxxx / 77xxxxxx"
                className={`${inputCls} font-mono`}
              />
            </div>

            <div>
              <label className={labelCls}>Email Address *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Membership Type</label>
              <select
                value={typeId}
                onChange={(e) => setTypeId(e.target.value)}
                className={inputCls}
              >
                {membershipTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label className={labelCls}>Status / FAB ID</label>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as typeof status)}
                  className={`${inputCls} min-w-0 px-2`}
                >
                  <option value="registered">Registered / Inactive</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="resigned">Resigned</option>
                  <option value="deceased">Deceased</option>
                </select>

                <input
                  type="text"
                  value={fabId}
                  onChange={(e) => setFabId(e.target.value.toUpperCase())}
                  placeholder="FAB ID"
                  className={`${inputCls} min-w-0 px-2 font-mono`}
                />
              </div>
            </div>
          </div>
        </section>
        {/* CARD 2: PERMANENT & PRESENT ADDRESS */}
        <section className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs">
          <div className="bg-[#2C1A12] px-4 py-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              2. Permanent &amp; Present Address
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-2.5 p-4">
            <div>
              <label className={labelCls}>Perm. Dzongkhag *</label>
              <select
                value={permDz}
                onChange={(e) => {
                  setPermDz(e.target.value);
                  setPermGw('');
                }}
                className={inputCls}
              >
                <option value="">Select</option>
                {dzongkhags.map((dz) => (
                  <option key={dz} value={dz}>
                    {dz}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Perm. Gewog</label>
              <select
                value={permGw}
                onChange={(e) => setPermGw(e.target.value)}
                className={inputCls}
              >
                <option value="">Select</option>
                {permGewogs.map((gw) => (
                  <option key={gw} value={gw}>
                    {gw}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Perm. Village</label>
              <input
                type="text"
                value={permVl}
                onChange={(e) => setPermVl(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Joined Date</label>
              <input
                type="date"
                value={joinedDate}
                onChange={(e) => setJoinedDate(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="col-span-2 py-0.5">
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-zinc-700">
                <input
                  type="checkbox"
                  checked={sameAddress}
                  onChange={(e) => setSameAddress(e.target.checked)}
                  className="rounded border-zinc-300"
                />
                Present address same as permanent
              </label>
            </div>

            <div>
              <label className={labelCls}>Pres. Dzongkhag *</label>
              <select
                disabled={sameAddress}
                value={sameAddress ? permDz : presDz}
                onChange={(e) => {
                  setPresDz(e.target.value);
                  setPresGw('');
                }}
                className={`${inputCls} disabled:bg-zinc-100`}
              >
                <option value="">Select</option>
                {dzongkhags.map((dz) => (
                  <option key={dz} value={dz}>
                    {dz}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Pres. Gewog / Thromde</label>
              <select
                disabled={sameAddress}
                value={sameAddress ? permGw : presGw}
                onChange={(e) => setPresGw(e.target.value)}
                className={`${inputCls} disabled:bg-zinc-100`}
              >
                <option value="">Select</option>
                {(sameAddress ? permGewogs : presGewogs).map((gw) => (
                  <option key={gw} value={gw}>
                    {gw}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-2">
              <label className={labelCls}>Present Locality / Village</label>
              <input
                type="text"
                disabled={sameAddress}
                value={sameAddress ? permVl : presVl}
                onChange={(e) => setPresVl(e.target.value)}
                className={`${inputCls} disabled:bg-zinc-100`}
              />
            </div>
          </div>
        </section>
        {/* CARD 3: BMDB PROFILE, FILMOGRAPHY, COMPANY & PHOTO */}
        <section className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs">
          <div className="flex items-center justify-between bg-[#2C1A12] px-4 py-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              3. BMDB Profile &amp; Photo
            </h3>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[10px] font-bold text-amber-200">
              <input
                type="checkbox"
                checked={isPro}
                onChange={(e) => setIsPro(e.target.checked)}
                className="rounded border-amber-400"
              />
              Publish to BMDB
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5 p-4">
            <div>
              <label className={labelCls}>Broad Category *</label>
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setTierId('');
                }}
                className={inputCls}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Primary Craft *</label>
              <select
                value={activeTier?.id || ''}
                onChange={(e) => setTierId(e.target.value)}
                className={inputCls}
              >
                {filteredTiers.map((ft) => (
                  <option key={ft.id} value={ft.id}>
                    {ft.designation}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Experience</label>
              <input
                type="text"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="10 Years"
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Education Level</label>
              <input
                type="text"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="BA / Diploma"
                className={inputCls}
              />
            </div>

            {isProductionCompanyCraft && (
              <>
                <div>
                  <label className={labelCls}>Production Company Name *</label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Official registered company name"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>BICMA License No.</label>
                  <input
                    type="text"
                    value={bicmaNo}
                    onChange={(e) => setBicmaNo(e.target.value)}
                    placeholder="License # (optional)"
                    className={inputCls}
                  />
                </div>
              </>
            )}

            <div>
              <label className={labelCls}>Awards Won</label>
              <input
                type="text"
                value={awardsWon}
                onChange={(e) => setAwardsWon(e.target.value)}
                placeholder="Optional"
                className={inputCls}
              />
            </div>

            <div className="min-w-0">
              <label className={labelCls}>Payment / Txn ID</label>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                  className={`${inputCls} min-w-0 px-2`}
                >
                  <option value="monthly_debit">Debit</option>
                  <option value="mbob">mBoB</option>
                  <option value="bank_transfer">Bank</option>
                  <option value="cash">Cash</option>
                </select>
                <input
                  type="text"
                  value={txnId}
                  onChange={(e) => setTxnId(e.target.value)}
                  placeholder="Txn ID"
                  className={`${inputCls} min-w-0 px-2`}
                />
              </div>
            </div>

            <div className="col-span-2">
              <label className={labelCls}>
                Participated in Film — As a:
              </label>
              <textarea
                rows={2}
                value={reportedFilms}
                onChange={(e) => setReportedFilms(e.target.value)}
                placeholder="e.g., Burusuru — As a: Director | Pindarika — As a: Lead Actor"
                className={inputCls}
              />
            </div>
            <div className="col-span-2">
              <label className={labelCls}>Short Artistic Bio</label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="col-span-2">
              <label className={labelCls}>Social Media Links</label>
              <div className="grid grid-cols-3 gap-1.5">
                <input
                  type="url"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="YouTube URL"
                  className={inputCls}
                />
                <input
                  type="url"
                  value={facebookUrl}
                  onChange={(e) => setFacebookUrl(e.target.value)}
                  placeholder="Facebook URL"
                  className={inputCls}
                />
                <input
                  type="url"
                  value={tiktokUrl}
                  onChange={(e) => setTiktokUrl(e.target.value)}
                  placeholder="TikTok URL"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="col-span-2 pt-0.5">
              <FileUploadField
                label="Profile / Passport Photo"
                folder="members"
                accept="image/*"
                value={photoUrl}
                onUploaded={setPhotoUrl}
                hint="Clear headshot for FAB ID & directory"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white px-5 py-3 shadow-xs">
        <p className="text-xs text-zinc-600">
          Registration Fee Due:{' '}
          <strong className="text-[#2C1A12]">
            Nu. {feeAmount.toLocaleString()}
          </strong>
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-[#2C1A12] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#3E261B] disabled:opacity-50"
        >
          {submitting
            ? 'Saving...'
            : initialData?.id
            ? 'Save Profile Changes →'
            : 'Save & Register Member →'}
        </button>
      </div>
    </form>
  );
}