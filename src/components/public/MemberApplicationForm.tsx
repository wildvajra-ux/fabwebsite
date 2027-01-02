'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { FileUploadField } from '@/components/admin/FileUploadField';
import {
  submitPublicMemberAction,
  getBhutanLocationsAction,
} from '@/app/(public)/membership/actions';
import {
  validateBhutanCid,
  validateBhutanPhone,
  validateEmail,
  validateAllSocialLinks,
} from '@/lib/validation';

interface CategoryOption {
  id: string;
  name: string;
}

interface CraftTierOption {
  id: string;
  category_id: string | null;
  designation: string;
  sort_order: number;
}

interface LocationRow {
  dzongkhag: string;
  name: string;
}

export interface MemberFormInitialData {
  id?: string;
  fab_member_id?: string | null;
  full_name?: string;
  stage_name?: string | null;
  cid_number?: string;
  date_of_birth?: string | null;
  gender?: string | null;
  blood_group?: string | null;
  phone?: string | null;
  email?: string | null;
  permanent_dzongkhag?: string | null;
  permanent_gewog?: string | null;
  permanent_village?: string | null;
  present_dzongkhag?: string | null;
  present_gewog?: string | null;
  present_village?: string | null;
  professional_category?: string | null;
  education_level?: string | null;
  professional_experience?: string | null;
  bio_summary?: string | null;
  reported_films?: string | null;
  company_name?: string | null;
  bicma_license_no?: string | null;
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
  initialLocations?: LocationRow[];
}

type FieldErrors = Record<string, string>;

export function MemberApplicationForm({
  mode = 'apply',
  initialData = null,
  initialLocations = [],
}: MemberApplicationFormProps) {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [locations, setLocations] = useState<LocationRow[]>(initialLocations);

  // Col 1: Personal & Contact
  const [fullName, setFullName] = useState(initialData?.full_name || '');
  const [stageName, setStageName] = useState(initialData?.stage_name || '');
  const [cidNumber, setCidNumber] = useState(initialData?.cid_number || '');
  const [dob, setDob] = useState(
    initialData?.date_of_birth ? String(initialData.date_of_birth).slice(0, 10) : ''
  );
  const [gender, setGender] = useState(initialData?.gender || '');
  const [bloodGroup, setBloodGroup] = useState(initialData?.blood_group || '');
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [email, setEmail] = useState(initialData?.email || '');

  // Col 2: Permanent & Present Address
  const [permDzongkhag, setPermDzongkhag] = useState(initialData?.permanent_dzongkhag || '');
  const [permGewog, setPermGewog] = useState(initialData?.permanent_gewog || '');
  const [permVillage, setPermVillage] = useState(initialData?.permanent_village || '');
  const [sameAsPerm, setSameAsPerm] = useState(false);
  const [presDzongkhag, setPresDzongkhag] = useState(initialData?.present_dzongkhag || 'Thimphu');
  const [presGewog, setPresGewog] = useState(initialData?.present_gewog || '');
  const [presVillage, setPresVillage] = useState(initialData?.present_village || '');

  // Col 3: BMDB Profile, Socials & Photo
  const [isFilmPro, setIsFilmPro] = useState(initialData?.is_film_professional ?? true);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [craftTiers, setCraftTiers] = useState<CraftTierOption[]>([]);
  const [broadCategoryId, setBroadCategoryId] = useState<string>('');
  const [category, setCategory] = useState(initialData?.professional_category || '');
  const [companyName, setCompanyName] = useState(initialData?.company_name || '');
  const [bicmaNo, setBicmaNo] = useState(initialData?.bicma_license_no || '');

  const [education, setEducation] = useState(initialData?.education_level || '');
  const [experience, setExperience] = useState(initialData?.professional_experience || '');
  const [bioSummary, setBioSummary] = useState(initialData?.bio_summary || '');
  const [reportedFilms, setReportedFilms] = useState(initialData?.reported_films || '');
  const [awardsWon, setAwardsWon] = useState(initialData?.awards_won || '');

  const [websiteUrl, setWebsiteUrl] = useState(initialData?.website_url || '');
  const [youtubeUrl, setYoutubeUrl] = useState(initialData?.social_links?.youtube || '');
  const [facebookUrl, setFacebookUrl] = useState(initialData?.social_links?.facebook || '');
  const [tiktokUrl, setTiktokUrl] = useState(initialData?.social_links?.tiktok || '');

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
      .maybeSingle()
      .then(({ data }) => {
        if (data) setCollectFees(Boolean(data.bool_value));
      });

    Promise.all([
      supabase.from('member_categories').select('id, name').order('name'),
      supabase
        .from('membership_fee_tiers')
        .select('id, category_id, designation, sort_order')
        .order('sort_order'),
    ]).then(([catRes, tierRes]) => {
      const cats = (catRes.data as CategoryOption[]) || [];
      const tiers = (tierRes.data as CraftTierOption[]) || [];
      setCategories(cats);
      setCraftTiers(tiers);

      if (tiers.length > 0) {
        const existingTier = initialData?.professional_category
          ? tiers.find((t) => t.designation === initialData.professional_category)
          : null;

        if (existingTier && existingTier.category_id) {
          setBroadCategoryId(existingTier.category_id);
          setCategory(existingTier.designation);
        } else if (cats.length > 0) {
          const defaultCat = cats[0];
          setBroadCategoryId(defaultCat.id);
          const firstCraft = tiers.find((t) => t.category_id === defaultCat.id);
          if (!initialData?.professional_category && firstCraft) {
            setCategory(firstCraft.designation);
          }
        }
      }
    });

    if (initialLocations.length === 0) {
      getBhutanLocationsAction().then((rows) => {
        if (rows.length > 0) setLocations(rows);
      });
    }
  }, [initialLocations.length, initialData?.professional_category]);

  const filteredCrafts = useMemo(
    () =>
      broadCategoryId
        ? craftTiers.filter((t) => t.category_id === broadCategoryId)
        : craftTiers,
    [craftTiers, broadCategoryId]
  );


  const dzongkhags = useMemo(
    () => Array.from(new Set(locations.map((l) => l.dzongkhag))).sort(),
    [locations]
  );

  const permGewogs = useMemo(
    () => locations.filter((l) => l.dzongkhag === permDzongkhag).map((l) => l.name),
    [locations, permDzongkhag]
  );

  const presGewogs = useMemo(
    () => locations.filter((l) => l.dzongkhag === presDzongkhag).map((l) => l.name),
    [locations, presDzongkhag]
  );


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

  const isProductionCompanyCraft = /production\s*company/i.test(category || '');

  function validateForm(): boolean {
    const errors: FieldErrors = {};
    if (!fullName.trim()) errors.fullName = 'Required';
    const cidErr = validateBhutanCid(cidNumber);
    if (!cidNumber.trim() || cidErr) {
      errors.cidNumber = cidErr || 'Must be 11 digits';
    }
    if (!gender) errors.gender = 'Required';
    const phoneErr = validateBhutanPhone(phone);
    if (phoneErr) errors.phone = 'Valid 17/77 mobile required';
    const emailErr = validateEmail(email);
    if (!email.trim() || emailErr) errors.email = 'Valid email required';
    if (!permDzongkhag) errors.permDzongkhag = 'Required';
    if (!presDzongkhag) errors.presDzongkhag = 'Required';
    if (isProductionCompanyCraft && !companyName.trim()) {
      errors.companyName = 'Required';
    }

    const { errors: socialErrs } = validateAllSocialLinks({
      youtube: youtubeUrl,
      facebook: facebookUrl,
      tiktok: tiktokUrl,
    });
    if (socialErrs.youtube) errors.youtubeUrl = socialErrs.youtube;
    if (socialErrs.facebook) errors.facebookUrl = socialErrs.facebook;
    if (socialErrs.tiktok) errors.tiktokUrl = socialErrs.tiktok;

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
    const socialLinksPayload = {
      ...(youtubeUrl.trim() ? { youtube: youtubeUrl.trim() } : {}),
      ...(facebookUrl.trim() ? { facebook: facebookUrl.trim() } : {}),
      ...(tiktokUrl.trim() ? { tiktok: tiktokUrl.trim() } : {}),
    };

    const res = await submitPublicMemberAction({
      mode,
      full_name: fullName.trim(),
      stage_name: stageName.trim() || null,
      cid_number: cidNumber.replace(/\s+/g, ''),
      date_of_birth: dob || null,
      gender: gender || null,
      blood_group: bloodGroup || null,
      phone: phone.trim(),
      email: email.trim(),
      permanent_dzongkhag: permDzongkhag || null,
      permanent_gewog: permGewog.trim() || null,
      permanent_village: permVillage.trim() || null,
      present_dzongkhag: (sameAsPerm ? permDzongkhag : presDzongkhag) || null,
      present_gewog: (sameAsPerm ? permGewog : presGewog).trim() || null,
      present_village: (sameAsPerm ? permVillage : presVillage).trim() || null,
      professional_category: category,
      education_level: education.trim() || null,
      professional_experience: experience.trim() || null,
      bio_summary: bioSummary.trim() || null,
      reported_films: reportedFilms.trim() || null,
      company_name: isProductionCompanyCraft ? companyName.trim() || null : null,
      bicma_license_no: isProductionCompanyCraft ? bicmaNo.trim() || null : null,
      awards_won: awardsWon.trim() || null,
      website_url: websiteUrl.trim() || null,
      social_links: socialLinksPayload,
      passport_photo_url: photoUrl || null,
      ...(collectFees && receiptUrl ? { payment_receipt_url: receiptUrl } : {}),
      ...(collectFees && txnId.trim() ? { payment_txn_id: txnId.trim() } : {}),
      is_film_professional: isFilmPro,
    });

    setSubmitting(false);
    if (res.error) {
      setError(res.error);
      return;
    }

    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const inputBase =
    'mt-0.5 w-full rounded-md border bg-[#FAF8F5] px-2.5 py-1.5 text-xs text-zinc-900 transition focus:bg-white focus:outline-none';
  const inputNormal = `${inputBase} border-zinc-300 focus:border-[#B45309]`;
  const inputError = `${inputBase} border-red-400 bg-red-50/40 focus:border-red-600`;
  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-emerald-200 bg-white p-8 text-center shadow-2xs sm:p-10">
        <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
          {mode === 'update' ? 'Profile Updated ✓' : 'Application Submitted ✓'}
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
                  Blood Group (Optional)
                </label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className={inputNormal}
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
            </div>

            <div className="grid grid-cols-2 gap-2.5">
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

            <div className="grid grid-cols-2 gap-2.5">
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
                    setPermGewog('');
                    if (sameAsPerm) {
                      setPresDzongkhag(val);
                      setPresGewog('');
                    }
                    clearError('permDzongkhag');
                  }}
                  className={fieldErrors.permDzongkhag ? inputError : inputNormal}
                >
                  <option value="">Select Dzongkhag</option>
                  {dzongkhags.map((d) => (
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
                <select
                  value={permGewog}
                  disabled={!permDzongkhag}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPermGewog(val);
                    if (sameAsPerm) setPresGewog(val);
                  }}
                  className={`${inputNormal} disabled:opacity-60`}
                >
                  <option value="">
                    {permDzongkhag ? 'Select Gewog' : 'Select Dzongkhag first'}
                  </option>
                  {permGewog && !permGewogs.includes(permGewog) && (
                    <option value={permGewog}>{permGewog}</option>
                  )}
                  {permGewogs.map((gw) => (
                    <option key={gw} value={gw}>
                      {gw}
                    </option>
                  ))}
                </select>
              </div>
            </div>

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
                    setPresGewog('');
                    clearError('presDzongkhag');
                  }}
                  className={`${fieldErrors.presDzongkhag ? inputError : inputNormal} disabled:opacity-60`}
                >
                  <option value="">Select Dzongkhag</option>
                  {dzongkhags.map((d) => (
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
                <select
                  value={presGewog}
                  disabled={sameAsPerm || !presDzongkhag}
                  onChange={(e) => setPresGewog(e.target.value)}
                  className={`${inputNormal} disabled:opacity-60`}
                >
                  <option value="">
                    {presDzongkhag ? 'Select Gewog / Thromde' : 'Select Dzongkhag first'}
                  </option>
                  {presGewog && !presGewogs.includes(presGewog) && (
                    <option value={presGewog}>{presGewog}</option>
                  )}
                  {presGewogs.map((gw) => (
                    <option key={gw} value={gw}>
                      {gw}
                    </option>
                  ))}
                </select>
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

            <div className="border-t border-zinc-100 pt-2">
              <label className="block text-[11px] font-bold text-zinc-700">
                Website / Portfolio
              </label>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://..."
                className={inputNormal}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-zinc-700">
                Social Links
              </label>
              <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div>
                  <input
                    type="url"
                    value={youtubeUrl}
                    onChange={(e) => {
                      setYoutubeUrl(e.target.value);
                      clearError('youtubeUrl');
                    }}
                    placeholder="YouTube URL"
                    className={fieldErrors.youtubeUrl ? inputError : inputNormal}
                  />
                  {fieldErrors.youtubeUrl && (
                    <p className="mt-0.5 text-[10px] font-semibold text-red-600">
                      {fieldErrors.youtubeUrl}
                    </p>
                  )}
                </div>
                <div>
                  <input
                    type="url"
                    value={facebookUrl}
                    onChange={(e) => {
                      setFacebookUrl(e.target.value);
                      clearError('facebookUrl');
                    }}
                    placeholder="Facebook URL"
                    className={fieldErrors.facebookUrl ? inputError : inputNormal}
                  />
                  {fieldErrors.facebookUrl && (
                    <p className="mt-0.5 text-[10px] font-semibold text-red-600">
                      {fieldErrors.facebookUrl}
                    </p>
                  )}
                </div>
                <div>
                  <input
                    type="url"
                    value={tiktokUrl}
                    onChange={(e) => {
                      setTiktokUrl(e.target.value);
                      clearError('tiktokUrl');
                    }}
                    placeholder="TikTok URL"
                    className={fieldErrors.tiktokUrl ? inputError : inputNormal}
                  />
                  {fieldErrors.tiktokUrl && (
                    <p className="mt-0.5 text-[10px] font-semibold text-red-600">
                      {fieldErrors.tiktokUrl}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
                {/* COLUMN 3: BMDB Profile & Photo */}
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
                  Broad Category <span className="text-red-600">*</span>
                </label>
                <select
                  value={broadCategoryId}
                  onChange={(e) => {
                    const nextCatId = e.target.value;
                    setBroadCategoryId(nextCatId);
                    const nextCrafts = craftTiers.filter(
                      (t) => t.category_id === nextCatId
                    );
                    if (nextCrafts.length > 0) {
                      setCategory(nextCrafts[0].designation);
                    }
                  }}
                  className={inputNormal}
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-zinc-700">
                  Primary Craft <span className="text-red-600">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={inputNormal}
                >
                  {category &&
                    !filteredCrafts.some((c) => c.designation === category) && (
                      <option value={category}>{category}</option>
                    )}
                  {filteredCrafts.map((c) => (
                    <option key={c.id} value={c.designation}>
                      {c.designation}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {isProductionCompanyCraft && (
              <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-amber-200 bg-amber-50/40 p-2.5">
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-zinc-700">
                      Production Company Name{' '}
                      <span className="text-red-600">*</span>
                    </label>
                    {fieldErrors.companyName && (
                      <span className="text-[10px] font-semibold text-red-600">
                        {fieldErrors.companyName}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => {
                      setCompanyName(e.target.value);
                      clearError('companyName');
                    }}
                    placeholder="Official registered company name"
                    className={
                      fieldErrors.companyName ? inputError : inputNormal
                    }
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-700">
                    BICMA License No.
                  </label>
                  <input
                    type="text"
                    value={bicmaNo}
                    onChange={(e) => setBicmaNo(e.target.value)}
                    placeholder="License # (optional)"
                    className={inputNormal}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-zinc-700">
                Awards Won
              </label>
              <textarea
                rows={2}
                value={awardsWon}
                onChange={(e) => setAwardsWon(e.target.value)}
                placeholder="List awards on separate lines (optional)"
                className={inputNormal}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-zinc-700">
                Participated in Film — As a:
              </label>
              <textarea
                rows={2}
                value={reportedFilms}
                onChange={(e) => setReportedFilms(e.target.value)}
                placeholder="e.g., Burusuru — As a: Director | Pindarika — As a: Lead Actor"
                className={inputNormal}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-zinc-700">
                Short Artistic Bio
              </label>
              <textarea
                rows={2}
                value={bioSummary}
                onChange={(e) => setBioSummary(e.target.value)}
                placeholder="Brief artistic background..."
                className={inputNormal}
              />
            </div>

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
              ? 'Save Profile Changes →'
              : 'Submit New Member Registration →'}
        </button>
      </div>
    </form>
  );
}
