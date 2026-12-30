'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { FileUploadField } from '@/components/admin/FileUploadField';

const DZONGKHAGS = [
  'Bumthang', 'Chhukha', 'Dagana', 'Gasa', 'Haa',
  'Lhuntse', 'Mongar', 'Paro', 'Pema Gatshel', 'Punakha',
  'Samdrup Jongkhar', 'Samtse', 'Sarpang', 'Thimphu', 'Trashigang',
  'Trashi Yangtse', 'Trongsa', 'Tsirang', 'Wangdue Phodrang', 'Zhemgang',
];

const CRAFT_CATEGORIES = [
  'Actor / Actress',
  'Director',
  'Producer',
  'Cinematographer (DOP)',
  'Film Editor',
  'Scriptwriter',
  'Sound Engineer / Music Composer',
  'Makeup & Costume Artist',
  'Production House / Studio',
  'Student / Emerging Filmmaker',
];

export interface MemberFormInitialData {
  id?: string;
  fab_member_id?: string | null;
  full_name?: string;
  stage_name?: string | null;
  cid_number?: string;
  date_of_birth?: string | null;
  gender?: string | null;
  phone?: string | null;
  email?: string | null;
  permanent_dzongkhag?: string | null;
  permanent_gewog?: string | null;
  permanent_village?: string | null;
  permanent_address?: string | null;
  present_dzongkhag?: string | null;
  present_gewog?: string | null;
  present_village?: string | null;
  professional_category?: string | null;
  education_level?: string | null;
  professional_experience?: string | null;
  bio_summary?: string | null;
  awards_won?: string | null;
  website_url?: string | null;
  social_links?: Record<string, string> | null;
  passport_photo_url?: string | null;
  is_film_professional?: boolean | null;
  status?: string | null;
}

interface MemberApplicationFormProps {
  mode?: 'apply' | 'update';
  initialData?: MemberFormInitialData | null;
  isRenewal?: boolean;
}

type FieldErrors = Record<string, string>;
export function MemberApplicationForm({
  mode = 'apply',
  initialData = null,
  isRenewal = false,
}: MemberApplicationFormProps) {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  // Col 1: Personal & Contact
  const [fullName, setFullName] = useState(initialData?.full_name || '');
  const [stageName, setStageName] = useState(initialData?.stage_name || '');
  const [cidNumber, setCidNumber] = useState(initialData?.cid_number || '');
  const [dob, setDob] = useState(initialData?.date_of_birth || '');
  const [gender, setGender] = useState(initialData?.gender || '');
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [email, setEmail] = useState(initialData?.email || '');

  // Col 2: Permanent & Present Address
  const [permDzongkhag, setPermDzongkhag] = useState(initialData?.permanent_dzongkhag || '');
  const [permGewog, setPermGewog] = useState(initialData?.permanent_gewog || '');
  const [permVillage, setPermVillage] = useState(initialData?.permanent_village || '');
  const [permAddress, setPermAddress] = useState(initialData?.permanent_address || '');
  const [sameAsPerm, setSameAsPerm] = useState(false);
  const [presDzongkhag, setPresDzongkhag] = useState(initialData?.present_dzongkhag || 'Thimphu');
  const [presGewog, setPresGewog] = useState(initialData?.present_gewog || '');
  const [presVillage, setPresVillage] = useState(initialData?.present_village || '');

  // Col 3: BMDB Profile, Socials & Photo
  const [isFilmPro, setIsFilmPro] = useState(initialData?.is_film_professional ?? true);
  const [category, setCategory] = useState(
    initialData?.professional_category || CRAFT_CATEGORIES[0]
  );
  const [education, setEducation] = useState(initialData?.education_level || '');
  const [experience, setExperience] = useState(initialData?.professional_experience || '');
  const [bioSummary, setBioSummary] = useState(initialData?.bio_summary || '');
  const [awardsWon, setAwardsWon] = useState(initialData?.awards_won || '');
  const [websiteUrl, setWebsiteUrl] = useState(initialData?.website_url || '');
  const [showSocials, setShowSocials] = useState(Boolean(initialData?.social_links));
  const [youtubeUrl, setYoutubeUrl] = useState(initialData?.social_links?.youtube || '');
  const [facebookUrl, setFacebookUrl] = useState(initialData?.social_links?.facebook || '');
  const [tiktokUrl, setTiktokUrl] = useState(initialData?.social_links?.tiktok || '');
  const [snapchatUrl, setSnapchatUrl] = useState(initialData?.social_links?.snapchat || '');
  const [twitterUrl, setTwitterUrl] = useState(initialData?.social_links?.twitter || '');
  const [photoUrl, setPhotoUrl] = useState(initialData?.passport_photo_url || '');

  // Conditional Fee Collection
  const [receiptUrl, setReceiptUrl] = useState('');
  const [txnId, setTxnId] = useState('');
  const [collectFees, setCollectFees] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from('site_settings')
      .select('bool_value')
      .eq('key', 'collect_membership_fees')
      .single()
      .then(({ data }) => {
        if (data) setCollectFees(Boolean(data.bool_value));
      });
  }, []);

  function clearError(field: string) {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function handleSameAddressToggle(checked: boolean) {
    setSameAsPerm(checked);
    if (checked) {
      if (permDzongkhag) setPresDzongkhag(permDzongkhag);
      setPresGewog(permGewog);
      setPresVillage(permVillage);
      clearError('presDzongkhag');
    }
  }

  function validateForm(): boolean {
    const errors: FieldErrors = {};
    if (!fullName.trim()) errors.fullName = 'Required';
    const cleanCid = cidNumber.replace(/\s+/g, '');
    if (!cleanCid || !/^\d{11}$/.test(cleanCid)) errors.cidNumber = 'Must be 11 digits';
    if (!gender) errors.gender = 'Required';
    const cleanPhone = phone.replace(/[\s\-+]/g, '');
    if (!cleanPhone || !/^(975)?(17|77)\d{6}$/.test(cleanPhone)) {
      errors.phone = 'Valid 17/77 mobile required';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Valid email required';
    }
    if (!permDzongkhag) errors.permDzongkhag = 'Required';
    if (!presDzongkhag) errors.presDzongkhag = 'Required';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!validateForm()) {
      setError('Please fix the highlighted fields before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const socialLinksPayload = {
        ...(youtubeUrl.trim() ? { youtube: youtubeUrl.trim() } : {}),
        ...(facebookUrl.trim() ? { facebook: facebookUrl.trim() } : {}),
        ...(tiktokUrl.trim() ? { tiktok: tiktokUrl.trim() } : {}),
        ...(snapchatUrl.trim() ? { snapchat: snapchatUrl.trim() } : {}),
        ...(twitterUrl.trim() ? { twitter: twitterUrl.trim() } : {}),
      };

      const payload = {
        full_name: fullName.trim(),
        stage_name: stageName.trim() || null,
        cid_number: cidNumber.replace(/\s+/g, ''),
        date_of_birth: dob || null,
        gender: gender || null,
        phone: phone.trim(),
        email: email.trim(),
        public_email: email.trim(),
        permanent_dzongkhag: permDzongkhag || null,
        permanent_gewog: permGewog.trim() || null,
        permanent_village: permVillage.trim() || null,
        permanent_address: permAddress.trim() || null,
        present_dzongkhag: presDzongkhag || null,
        present_gewog: presGewog.trim() || null,
        present_village: presVillage.trim() || null,
        professional_category: category,
        education_level: education.trim() || null,
        professional_experience: experience.trim() || null,
        bio_summary: bioSummary.trim() || null,
        awards_won: awardsWon.trim() || null,
        website_url: websiteUrl.trim() || null,
        social_links: socialLinksPayload,
        passport_photo_url: photoUrl || null,
        ...(collectFees && receiptUrl ? { payment_receipt_url: receiptUrl } : {}),
        ...(collectFees && txnId.trim() ? { payment_txn_id: txnId.trim() } : {}),
        is_film_professional: isFilmPro,
      };

      if (mode === 'update') {
        const { data: ok, error: updateErr } = await supabase.rpc(
          'update_member_by_cid',
          {
            p_cid: cidNumber.replace(/\s+/g, ''),
            p_stage_name: stageName.trim(),
            p_phone: phone.trim(),
            p_email: email.trim(),
            p_dob: dob || null,
            p_gender: gender,
            p_perm_dzongkhag: permDzongkhag,
            p_perm_gewog: permGewog.trim(),
            p_perm_village: permVillage.trim(),
            p_perm_address: permAddress.trim(),
            p_pres_dzongkhag: presDzongkhag,
            p_pres_gewog: presGewog.trim(),
            p_pres_village: presVillage.trim(),
            p_category: category,
            p_education: education.trim(),
            p_experience: experience.trim(),
            p_bio: bioSummary.trim(),
            p_awards: awardsWon.trim(),
            p_website: websiteUrl.trim(),
            p_social_links: socialLinksPayload,
            p_is_film_pro: isFilmPro,
            p_photo_url: photoUrl,
          }
        );

        if (updateErr) throw updateErr;
        if (!ok) throw new Error('Could not update profile.');
      } else {
        const { error: insertErr } = await supabase.from('members').insert({
          ...payload,
          status: 'pending',
          admin_notes: 'Online New Member Registration',
        });
        if (insertErr) throw insertErr;
      }

      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Could not save details. Please verify all fields.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputBase =
    'mt-0.5 w-full rounded-md border bg-[#FAF8F5] px-2.5 py-1.5 text-xs text-zinc-900 transition focus:bg-white focus:outline-none';
  const inputNormal = `${inputBase} border-zinc-300 focus:border-[#B45309]`;
  const inputError = `${inputBase} border-red-400 bg-red-50/40 focus:border-red-600`;
  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-emerald-200 bg-white p-8 text-center shadow-2xs sm:p-10">
        <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
          {mode === 'update' ? 'Profile Updated \u2713' : 'Application Submitted \u2713'}
        </span>
        <h2 className="mt-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-[#2C1A12] sm:text-3xl">
          Thank You, {fullName}!
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-zinc-600 sm:text-sm">
          {mode === 'update'
            ? 'Your official Film Association of Bhutan member profile has been updated.'
            : 'Your registration has been received by the FAB Secretariat. Once verified and approved, your official FAB Member ID will appear in the Registered Member List.'}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href="/membership/directory"
            className="rounded-lg bg-[#2C1A12] px-4 py-2 text-xs font-bold text-amber-300 transition hover:bg-[#B45309] hover:text-white"
          >
            View Registered Members
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-zinc-300 px-4 py-2 text-xs font-bold text-zinc-700 hover:bg-[#F3F4F7]"
          >
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700"
        >
          {error}
        </div>
      )}

      {/* 3-COLUMN SIDE-BY-SIDE COMPACT GRID (1 Row on Desktop) */}
      <div className="grid items-stretch gap-4 lg:grid-cols-3">
        {/* COLUMN 1: Personal & Contact */}
        <section className="flex flex-col overflow-hidden rounded-xl border border-zinc-300 bg-white shadow-2xs">
          <div className="border-b border-zinc-200 bg-[#2C1A12] px-4 py-2.5">
            <h2 className="font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wide text-amber-300">
              1. Personal &amp; Contact
            </h2>
          </div>

          <div className="flex-1 space-y-2.5 p-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-zinc-700">
                    Legal Name (CID) <span className="text-red-600">*</span>
                  </label>
                  {fieldErrors.fullName && (
                    <span className="text-[10px] font-semibold text-red-600">
                      {fieldErrors.fullName}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearError('fullName');
                  }}
                  placeholder="Full legal name"
                  className={fieldErrors.fullName ? inputError : inputNormal}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-zinc-700">
                  Stage / Screen Name
                </label>
                <input
                  type="text"
                  value={stageName}
                  onChange={(e) => setStageName(e.target.value)}
                  placeholder="Optional"
                  className={inputNormal}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-zinc-700">
                    CID Number <span className="text-red-600">*</span>
                  </label>
                  <span className="font-mono text-[10px] text-zinc-400">
                    {cidNumber.length}/11
                  </span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={11}
                  disabled={mode === 'update'}
                  value={cidNumber}
                  onChange={(e) => {
                    setCidNumber(e.target.value.replace(/\D/g, ''));
                    clearError('cidNumber');
                  }}
                  placeholder="11-digit CID"
                  className={`font-mono ${fieldErrors.cidNumber ? inputError : inputNormal} disabled:opacity-60`}
                />
                {fieldErrors.cidNumber && (
                  <p className="mt-0.5 text-[10px] font-semibold text-red-600">
                    {fieldErrors.cidNumber}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-zinc-700">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className={inputNormal}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-zinc-700">
                    Gender <span className="text-red-600">*</span>
                  </label>
                  {fieldErrors.gender && (
                    <span className="text-[10px] font-semibold text-red-600">
                      {fieldErrors.gender}
                    </span>
                  )}
                </div>
                <select
                  value={gender}
                  onChange={(e) => {
                    setGender(e.target.value);
                    clearError('gender');
                  }}
                  className={fieldErrors.gender ? inputError : inputNormal}
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-zinc-700">
                  Mobile No. <span className="text-red-600">*</span>
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  maxLength={12}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clearError('phone');
                  }}
                  placeholder="17xxxxxx / 77xxxxxx"
                  className={`font-mono ${fieldErrors.phone ? inputError : inputNormal}`}
                />
                {fieldErrors.phone && (
                  <p className="mt-0.5 text-[10px] font-semibold text-red-600">
                    {fieldErrors.phone}
                  </p>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-zinc-700">
                  Email Address <span className="text-red-600">*</span>
                </label>
                {fieldErrors.email && (
                  <span className="text-[10px] font-semibold text-red-600">
                    {fieldErrors.email}
                  </span>
                )}
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError('email');
                }}
                placeholder="you@example.com"
                className={fieldErrors.email ? inputError : inputNormal}
              />
            </div>
          </div>
        </section>
        {/* COLUMN 2: Permanent & Present Address */}
        <section className="flex flex-col overflow-hidden rounded-xl border border-zinc-300 bg-white shadow-2xs">
          <div className="border-b border-zinc-200 bg-[#2C1A12] px-4 py-2.5">
            <h2 className="font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wide text-amber-300">
              2. Permanent &amp; Present Address
            </h2>
          </div>

          <div className="flex-1 space-y-2.5 p-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-zinc-700">
                    Perm. Dzongkhag <span className="text-red-600">*</span>
                  </label>
                  {fieldErrors.permDzongkhag && (
                    <span className="text-[10px] font-semibold text-red-600">
                      {fieldErrors.permDzongkhag}
                    </span>
                  )}
                </div>
                <select
                  value={permDzongkhag}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPermDzongkhag(val);
                    if (sameAsPerm) setPresDzongkhag(val);
                    clearError('permDzongkhag');
                  }}
                  className={fieldErrors.permDzongkhag ? inputError : inputNormal}
                >
                  <option value="">Select Dzongkhag</option>
                  {DZONGKHAGS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-zinc-700">
                  Perm. Gewog
                </label>
                <input
                  type="text"
                  value={permGewog}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPermGewog(val);
                    if (sameAsPerm) setPresGewog(val);
                  }}
                  placeholder="Gewog"
                  className={inputNormal}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-zinc-700">
                  Perm. Village
                </label>
                <input
                  type="text"
                  value={permVillage}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPermVillage(val);
                    if (sameAsPerm) setPresVillage(val);
                  }}
                  placeholder="Village"
                  className={inputNormal}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-zinc-700">
                  House / Thram No.
                </label>
                <input
                  type="text"
                  value={permAddress}
                  onChange={(e) => setPermAddress(e.target.value)}
                  placeholder="Optional"
                  className={inputNormal}
                />
              </div>
            </div>

            <div className="border-t border-zinc-100 pt-2">
              <label className="flex cursor-pointer items-center gap-2 text-[11px] font-semibold text-zinc-700">
                <input
                  type="checkbox"
                  checked={sameAsPerm}
                  onChange={(e) => handleSameAddressToggle(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-zinc-300 text-[#B45309] focus:ring-0"
                />
                <span>Present address same as permanent</span>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-zinc-700">
                    Pres. Dzongkhag <span className="text-red-600">*</span>
                  </label>
                  {fieldErrors.presDzongkhag && (
                    <span className="text-[10px] font-semibold text-red-600">
                      {fieldErrors.presDzongkhag}
                    </span>
                  )}
                </div>
                <select
                  value={presDzongkhag}
                  disabled={sameAsPerm}
                  onChange={(e) => {
                    setPresDzongkhag(e.target.value);
                    clearError('presDzongkhag');
                  }}
                  className={`${fieldErrors.presDzongkhag ? inputError : inputNormal} disabled:opacity-60`}
                >
                  <option value="">Select Dzongkhag</option>
                  {DZONGKHAGS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-zinc-700">
                  Pres. Gewog / Thromde
                </label>
                <input
                  type="text"
                  value={presGewog}
                  disabled={sameAsPerm}
                  onChange={(e) => setPresGewog(e.target.value)}
                  placeholder="e.g., Kawang"
                  className={`${inputNormal} disabled:opacity-60`}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-zinc-700">
                Present Locality / Village
              </label>
              <input
                type="text"
                value={presVillage}
                disabled={sameAsPerm}
                onChange={(e) => setPresVillage(e.target.value)}
                placeholder="e.g., Babesa, Thimphu"
                className={`${inputNormal} disabled:opacity-60`}
              />
            </div>
          </div>
        </section>
        {/* COLUMN 3: BMDB Profile, Socials & Photo */}
        <section className="flex flex-col overflow-hidden rounded-xl border border-zinc-300 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-zinc-200 bg-[#2C1A12] px-4 py-2.5">
            <h2 className="font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wide text-amber-300">
              3. BMDB Profile &amp; Photo
            </h2>
            <label className="flex cursor-pointer items-center gap-1.5 text-[10px] font-bold text-amber-100">
              <input
                type="checkbox"
                checked={isFilmPro}
                onChange={(e) => setIsFilmPro(e.target.checked)}
                className="h-3 w-3 rounded border-amber-300 text-[#B45309] focus:ring-0"
              />
              <span>Public BMDB</span>
            </label>
          </div>

          <div className="flex-1 space-y-2.5 p-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-zinc-700">
                  Primary Craft <span className="text-red-600">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={inputNormal}
                >
                  {CRAFT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-zinc-700">
                  Experience
                </label>
                <input
                  type="text"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="e.g., 5 Years"
                  className={inputNormal}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-zinc-700">
                  Education Level
                </label>
                <input
                  type="text"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="e.g., BA / Diploma"
                  className={inputNormal}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-zinc-700">
                  Awards Won
                </label>
                <input
                  type="text"
                  value={awardsWon}
                  onChange={(e) => setAwardsWon(e.target.value)}
                  placeholder="Optional"
                  className={inputNormal}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-zinc-700">
                Short Bio &amp; Filmography
              </label>
              <textarea
                rows={2}
                value={bioSummary}
                onChange={(e) => setBioSummary(e.target.value)}
                placeholder="Films worked on or artistic background..."
                className={inputNormal}
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-zinc-700">
                  Website / Portfolio
                </label>
                <button
                  type="button"
                  onClick={() => setShowSocials(!showSocials)}
                  className="text-[10px] font-bold text-[#B45309] hover:underline"
                >
                  {showSocials ? 'Hide Social Links' : '+ Add Social Links'}
                </button>
              </div>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://..."
                className={inputNormal}
              />
            </div>

            {showSocials && (
              <div className="grid grid-cols-2 gap-2 rounded-lg border border-zinc-200 bg-[#FAF8F5] p-2.5">
                <input
                  type="url"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="YouTube URL"
                  className="rounded border border-zinc-300 bg-white px-2 py-1 text-[11px] focus:border-[#B45309] focus:outline-none"
                />
                <input
                  type="url"
                  value={facebookUrl}
                  onChange={(e) => setFacebookUrl(e.target.value)}
                  placeholder="Facebook URL"
                  className="rounded border border-zinc-300 bg-white px-2 py-1 text-[11px] focus:border-[#B45309] focus:outline-none"
                />
                <input
                  type="url"
                  value={tiktokUrl}
                  onChange={(e) => setTiktokUrl(e.target.value)}
                  placeholder="TikTok URL"
                  className="rounded border border-zinc-300 bg-white px-2 py-1 text-[11px] focus:border-[#B45309] focus:outline-none"
                />
                <input
                  type="text"
                  value={snapchatUrl}
                  onChange={(e) => setSnapchatUrl(e.target.value)}
                  placeholder="Snapchat"
                  className="rounded border border-zinc-300 bg-white px-2 py-1 text-[11px] focus:border-[#B45309] focus:outline-none"
                />
                <input
                  type="url"
                  value={twitterUrl}
                  onChange={(e) => setTwitterUrl(e.target.value)}
                  placeholder="X / Twitter URL"
                  className="col-span-2 rounded border border-zinc-300 bg-white px-2 py-1 text-[11px] focus:border-[#B45309] focus:outline-none"
                />
              </div>
            )}

            <FileUploadField
              label="Profile / Passport Photo"
              folder="members"
              accept="image/*"
              value={photoUrl}
              onUploaded={(url) => setPhotoUrl(url)}
              hint="Clear headshot for FAB ID & directory"
            />

            {collectFees && (
              <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50/40 p-2.5">
                <FileUploadField
                  label="Fee Receipt (mBoB)"
                  folder="receipts"
                  accept="image/*,.pdf"
                  value={receiptUrl}
                  onUploaded={(url) => setReceiptUrl(url)}
                  hint="Screenshot or PDF"
                />
                <input
                  type="text"
                  value={txnId}
                  onChange={(e) => setTxnId(e.target.value)}
                  placeholder="mBoB Journal / Ref No."
                  className="w-full rounded border border-zinc-300 bg-white px-2.5 py-1 text-xs focus:border-[#B45309] focus:outline-none"
                />
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Compact Bottom Submit Strip */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-zinc-300 bg-[#F5F0EB] px-4 py-3 sm:flex-row">
        <p className="text-xs text-[#5C4438]">
          By submitting, you confirm that the CID and personal details provided are accurate.
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="w-full shrink-0 rounded-lg bg-[#2C1A12] px-6 py-2.5 text-xs font-bold text-amber-300 shadow-2xs transition hover:bg-[#B45309] hover:text-white disabled:opacity-50 sm:w-auto sm:text-sm"
        >
          {submitting
            ? 'Saving...'
            : mode === 'update'
              ? 'Save Profile Changes \u2192'
              : 'Submit New Member Registration \u2192'}
        </button>
      </div>
    </form>
  );
}
