'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { FileUploadField } from '@/components/admin/FileUploadField';

const DZONGKHAGS = [
  'Bumthang',
  'Chhukha',
  'Dagana',
  'Gasa',
  'Haa',
  'Lhuntse',
  'Mongar',
  'Paro',
  'Pema Gatshel',
  'Punakha',
  'Samdrup Jongkhar',
  'Samtse',
  'Sarpang',
  'Thimphu',
  'Trashigang',
  'Trashi Yangtse',
  'Trongsa',
  'Tsirang',
  'Wangdue Phodrang',
  'Zhemgang',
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

interface FullMemberProfile {
  id: string;
  fab_member_id: string | null;
  full_name: string;
  stage_name: string | null;
  phone: string | null;
  email: string | null;
  date_of_birth: string | null;
  gender: string | null;
  permanent_dzongkhag: string | null;
  permanent_gewog: string | null;
  permanent_village: string | null;
  permanent_address: string | null;
  present_dzongkhag: string | null;
  present_gewog: string | null;
  present_village: string | null;
  professional_category: string | null;
  education_level: string | null;
  professional_experience: string | null;
  bio_summary: string | null;
  awards_won: string | null;
  website_url: string | null;
  social_links: Record<string, string> | null;
  is_film_professional: boolean;
  passport_photo_url: string | null;
}

function UpdateProfileContent() {
  const searchParams = useSearchParams();
  const preselectedName = searchParams.get('name') || '';

  const [cidInput, setCidInput] = useState('');
  const [member, setMember] = useState<FullMemberProfile | null>(null);
  const [verifying, setVerifying] = useState(false);

  // Personal & Contact
  const [stageName, setStageName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');

  // Permanent Address
  const [permDzongkhag, setPermDzongkhag] = useState('');
  const [permGewog, setPermGewog] = useState('');
  const [permVillage, setPermVillage] = useState('');
  const [permAddress, setPermAddress] = useState('');

  // Present Address
  const [presDzongkhag, setPresDzongkhag] = useState('Thimphu');
  const [presGewog, setPresGewog] = useState('');
  const [presVillage, setPresVillage] = useState('');

  // Public BMDB & Social Media
  const [isFilmPro, setIsFilmPro] = useState(true);
  const [category, setCategory] = useState(CRAFT_CATEGORIES[0]);
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [bioSummary, setBioSummary] = useState('');
  const [awardsWon, setAwardsWon] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [tiktokUrl, setTiktokUrl] = useState('');
  const [snapchatUrl, setSnapchatUrl] = useState('');
  const [twitterUrl, setTwitterUrl] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  async function handleVerifyCid(e: React.FormEvent) {
    e.preventDefault();
    if (!cidInput.trim()) return;

    setVerifying(true);
    setError('');
    setSaved(false);

    try {
      const supabase = createClient();
      const { data, error: rpcErr } = await supabase.rpc('verify_member_by_cid', {
        p_cid: cidInput.trim(),
      });

      if (rpcErr) throw rpcErr;

      const found = Array.isArray(data) ? data[0] : data;
      if (!found) {
        setError(
          'No registered member found with this CID number. Please verify your 11-digit CID or submit a new application.'
        );
        return;
      }

      const links = found.social_links || {};
      setMember(found);
      setStageName(found.stage_name || '');
      setPhone(found.phone || '');
      setEmail(found.email || '');
      setDob(found.date_of_birth || '');
      setGender(found.gender || '');
      setPermDzongkhag(found.permanent_dzongkhag || '');
      setPermGewog(found.permanent_gewog || '');
      setPermVillage(found.permanent_village || '');
      setPermAddress(found.permanent_address || '');
      setPresDzongkhag(found.present_dzongkhag || 'Thimphu');
      setPresGewog(found.present_gewog || '');
      setPresVillage(found.present_village || '');
      setIsFilmPro(found.is_film_professional ?? true);
      setCategory(found.professional_category || CRAFT_CATEGORIES[0]);
      setEducation(found.education_level || '');
      setExperience(found.professional_experience || '');
      setBioSummary(found.bio_summary || '');
      setAwardsWon(found.awards_won || '');
      setWebsiteUrl(found.website_url || '');
      setYoutubeUrl(links.youtube || '');
      setFacebookUrl(links.facebook || '');
      setTiktokUrl(links.tiktok || '');
      setSnapchatUrl(links.snapchat || '');
      setTwitterUrl(links.twitter || '');
      setPhotoUrl(found.passport_photo_url || '');
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to verify CID right now.'
      );
    } finally {
      setVerifying(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!member) return;

    setSaving(true);
    setError('');

    try {
      const supabase = createClient();
      const socialLinksPayload = {
        ...(youtubeUrl.trim() ? { youtube: youtubeUrl.trim() } : {}),
        ...(facebookUrl.trim() ? { facebook: facebookUrl.trim() } : {}),
        ...(tiktokUrl.trim() ? { tiktok: tiktokUrl.trim() } : {}),
        ...(snapchatUrl.trim() ? { snapchat: snapchatUrl.trim() } : {}),
        ...(twitterUrl.trim() ? { twitter: twitterUrl.trim() } : {}),
      };

      const { data: ok, error: updateErr } = await supabase.rpc(
        'update_member_by_cid',
        {
          p_cid: cidInput.trim(),
          p_stage_name: stageName,
          p_phone: phone,
          p_email: email,
          p_dob: dob || null,
          p_gender: gender,
          p_perm_dzongkhag: permDzongkhag,
          p_perm_gewog: permGewog,
          p_perm_village: permVillage,
          p_perm_address: permAddress,
          p_pres_dzongkhag: presDzongkhag,
          p_pres_gewog: presGewog,
          p_pres_village: presVillage,
          p_category: category,
          p_education: education,
          p_experience: experience,
          p_bio: bioSummary,
          p_awards: awardsWon,
          p_website: websiteUrl,
          p_social_links: socialLinksPayload,
          p_is_film_pro: isFilmPro,
          p_photo_url: photoUrl,
        }
      );

      if (updateErr) throw updateErr;
      if (!ok) throw new Error('Could not update profile.');

      setSaved(true);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Failed to save profile updates.'
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      <div className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Registered Member Self-Service
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
          Update Your Member Profile
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
          Verify your registered Citizenship Identity (CID) number to complete or update your official FAB member details, address, and public BMDB directory profile.
        </p>

        {/* Sub-navigation */}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/membership/update-profile"
            className="rounded-lg bg-[#2C1A12] px-3.5 py-2 text-xs font-bold text-white"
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
            className="rounded-lg bg-[#F3F4F7] px-3.5 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12]"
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

      <div className="mx-auto mt-8 max-w-4xl">
        {!member ? (
          /* Step 1: CID Verification Prompt */
          <form
            onSubmit={handleVerifyCid}
            className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-10"
          >
            <div>
              {preselectedName && (
                <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-[#EEF6FF] px-3 py-1.5 text-xs font-bold text-[#2C1A12]">
                  <span>Selected Member:</span>
                  <span className="text-[#B45309]">{preselectedName}</span>
                </div>
              )}
              <h2 className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-[#2C1A12]">
                Step 1: Verify Your CID Number
              </h2>
              <p className="mt-1 text-sm text-zinc-600">
                Enter your 11-digit CID number registered with the Film Association of Bhutan to load your profile.
              </p>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <div>
              <label
                htmlFor="cid-lookup"
                className="block text-xs font-bold text-zinc-700"
              >
                Citizenship Identity (CID) Number *
              </label>
              <input
                id="cid-lookup"
                type="text"
                required
                value={cidInput}
                onChange={(e) => setCidInput(e.target.value)}
                placeholder="Enter your 11-digit CID number"
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-4 py-3 text-base font-medium tracking-wide focus:border-[#B45309] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={verifying}
              className="w-full rounded-lg bg-[#2C1A12] py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#B45309] disabled:opacity-50"
            >
              {verifying ? 'Verifying CID...' : 'Verify & Load My Profile →'}
            </button>
          </form>
        ) : saved ? (
          /* Success Screen */
          <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-xs sm:p-12">
            <span className="inline-block rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-800">
              Profile Updated ✓
            </span>
            <h2 className="mt-3 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase text-[#2C1A12]">
              Thank You, {member.full_name}!
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-zinc-600">
              Your member record and public BMDB directory profile have been updated.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/professionals"
                className="rounded-lg bg-[#2C1A12] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#B45309]"
              >
                View Film Professionals Directory
              </Link>
              <Link
                href="/membership/directory"
                className="rounded-lg border border-zinc-300 px-5 py-2.5 text-sm font-bold text-zinc-700 hover:bg-[#F3F4F7]"
              >
                Registered Member List
              </Link>
            </div>
          </div>
        ) : (
          /* Step 2: Full Editable Profile Form */
          <form
            onSubmit={handleSaveProfile}
            className="space-y-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-10"
          >
            {/* Verified Identity Header (Name & CID Locked) */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#EEF6FF] px-2.5 py-0.5 font-mono text-xs font-bold text-[#B45309]">
                    {member.fab_member_id || 'VERIFIED MEMBER'}
                  </span>
                  <span className="text-xs font-semibold text-zinc-500">
                    CID: {cidInput.trim()} (Verified)
                  </span>
                </div>
                <h2 className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-[#2C1A12] sm:text-3xl">
                  {member.full_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMember(null);
                  setCidInput('');
                }}
                className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-[#F3F4F7] hover:text-[#2C1A12]"
              >
                Switch CID
              </button>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            {/* Section 1: Personal & Contact Information */}
            <section className="space-y-4">
              <h3 className="font-[family-name:var(--font-oswald)] text-lg font-bold uppercase text-[#2C1A12]">
                1. Personal &amp; Contact Information
              </h3>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    Screen / Stage Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={stageName}
                    onChange={(e) => setStageName(e.target.value)}
                    placeholder="Public credited name"
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    Gender
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="17xxxxxx / 77xxxxxx"
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Section 2: Permanent & Present Address */}
            <section className="space-y-4 border-t border-zinc-100 pt-6">
              <h3 className="font-[family-name:var(--font-oswald)] text-lg font-bold uppercase text-[#2C1A12]">
                2. Permanent &amp; Present Address
              </h3>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    Permanent Dzongkhag
                  </label>
                  <select
                    value={permDzongkhag}
                    onChange={(e) => setPermDzongkhag(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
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
                  <label className="block text-xs font-bold text-zinc-700">
                    Permanent Gewog
                  </label>
                  <input
                    type="text"
                    value={permGewog}
                    onChange={(e) => setPermGewog(e.target.value)}
                    placeholder="Gewog"
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    Permanent Village
                  </label>
                  <input
                    type="text"
                    value={permVillage}
                    onChange={(e) => setPermVillage(e.target.value)}
                    placeholder="Village"
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    House / Thram No.
                  </label>
                  <input
                    type="text"
                    value={permAddress}
                    onChange={(e) => setPermAddress(e.target.value)}
                    placeholder="Optional"
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    Present Dzongkhag
                  </label>
                  <select
                    value={presDzongkhag}
                    onChange={(e) => setPresDzongkhag(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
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
                  <label className="block text-xs font-bold text-zinc-700">
                    Present Gewog / Thromde
                  </label>
                  <input
                    type="text"
                    value={presGewog}
                    onChange={(e) => setPresGewog(e.target.value)}
                    placeholder="e.g., Kawang / Babesa"
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    Present Locality / Village
                  </label>
                  <input
                    type="text"
                    value={presVillage}
                    onChange={(e) => setPresVillage(e.target.value)}
                    placeholder="Locality"
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Section 3: Public BMDB Profile & Social Media */}
            <section className="space-y-4 border-t border-zinc-100 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-[family-name:var(--font-oswald)] text-lg font-bold uppercase text-[#2C1A12]">
                  3. Public BMDB Profile &amp; Social Media
                </h3>

                <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-[#EEF6FF] px-3 py-1.5 text-xs font-bold text-[#2C1A12]">
                  <input
                    type="checkbox"
                    checked={isFilmPro}
                    onChange={(e) => setIsFilmPro(e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-300 text-[#B45309] focus:ring-[#B45309]"
                  />
                  <span>Publish to Public BMDB Directory</span>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    Primary Craft / Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  >
                    {CRAFT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    Education Level
                  </label>
                  <input
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="e.g., BA in Arts / Film Diploma"
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    Experience (Years / Details)
                  </label>
                  <input
                    type="text"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="e.g., 10 Years"
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700">
                  Biography Summary
                </label>
                <textarea
                  rows={4}
                  value={bioSummary}
                  onChange={(e) => setBioSummary(e.target.value)}
                  placeholder="Write a short bio, notable films worked on, and artistic background..."
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    Awards Won (Optional)
                  </label>
                  <input
                    type="text"
                    value={awardsWon}
                    onChange={(e) => setAwardsWon(e.target.value)}
                    placeholder="e.g., Best Actor 2022, National Film Awards"
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    Portfolio / Production Website (Optional)
                  </label>
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Optional Social Media Profiles */}
              <div className="rounded-xl border border-zinc-200 bg-[#F9FBFC] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#2C1A12]">
                  Social Media Profiles (All Optional)
                </p>

                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      YouTube Channel URL
                    </label>
                    <input
                      type="url"
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      placeholder="https://youtube.com@..."
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs focus:border-[#B45309] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Facebook Profile / Page URL
                    </label>
                    <input
                      type="url"
                      value={facebookUrl}
                      onChange={(e) => setFacebookUrl(e.target.value)}
                      placeholder="https://facebook.com..."
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs focus:border-[#B45309] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      TikTok Profile URL
                    </label>
                    <input
                      type="url"
                      value={tiktokUrl}
                      onChange={(e) => setTiktokUrl(e.target.value)}
                      placeholder="https://tiktok.com@..."
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs focus:border-[#B45309] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Snapchat Username / URL
                    </label>
                    <input
                      type="text"
                      value={snapchatUrl}
                      onChange={(e) => setSnapchatUrl(e.target.value)}
                      placeholder="https://snapchat.com..."
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs focus:border-[#B45309] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Twitter (X) Profile URL
                    </label>
                    <input
                      type="url"
                      value={twitterUrl}
                      onChange={(e) => setTwitterUrl(e.target.value)}
                      placeholder="https://x.com..."
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs focus:border-[#B45309] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <FileUploadField
                label="Profile / Passport Photo"
                folder="members"
                accept="image/*"
                value={photoUrl}
                onUploaded={(url) => setPhotoUrl(url)}
                hint="JPG or PNG headshot for your FAB ID and public directory profile"
              />
            </section>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-[#2C1A12] py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#B45309] disabled:opacity-50"
            >
              {saving ? 'Saving Profile...' : 'Save Updated Profile ✓'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function UpdateMemberProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 py-12 text-center text-sm text-zinc-500">
          Loading member verification portal...
        </div>
      }
    >
      <UpdateProfileContent />
    </Suspense>
  );
}
