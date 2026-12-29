'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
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

const STEPS = [
  { id: 1, label: '1. Personal & Contact' },
  { id: 2, label: '2. Permanent & Present Address' },
  { id: 3, label: '3. BMDB Profile & Photo' },
];

export default function ApplyNewMembershipPage() {
  const [step, setStep] = useState(1);
  const [stepError, setStepError] = useState('');

  // Step 1: Personal & Contact
  const [fullName, setFullName] = useState('');
  const [stageName, setStageName] = useState('');
  const [cidNumber, setCidNumber] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Step 2: Permanent & Present Address
  const [permDzongkhag, setPermDzongkhag] = useState('');
  const [permGewog, setPermGewog] = useState('');
  const [permVillage, setPermVillage] = useState('');
  const [permAddress, setPermAddress] = useState('');
  const [presDzongkhag, setPresDzongkhag] = useState('Thimphu');
  const [presGewog, setPresGewog] = useState('');
  const [presVillage, setPresVillage] = useState('');

  // Step 3: BMDB Profile, Social Media & Photo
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

  function validateStep(targetStep: number): boolean {
    setStepError('');

    if (targetStep === 1) {
      if (!fullName.trim()) {
        setStepError('Please enter your Full Legal Name as per CID.');
        return false;
      }
      if (!cidNumber.trim()) {
        setStepError('Please enter your 11-digit CID or License Number.');
        return false;
      }
      if (!gender) {
        setStepError('Please select your Gender.');
        return false;
      }
      if (!phone.trim()) {
        setStepError('Please enter your Mobile Number.');
        return false;
      }
      if (!email.trim() || !email.includes('@')) {
        setStepError('Please enter a valid Email Address.');
        return false;
      }
    }

    if (targetStep === 2) {
      if (!permDzongkhag) {
        setStepError('Please select your Permanent Dzongkhag.');
        return false;
      }
      if (!presDzongkhag) {
        setStepError('Please select your Present Dzongkhag.');
        return false;
      }
    }

    return true;
  }

  function handleNextStep() {
    if (validateStep(step)) {
      setStep((prev) => Math.min(3, prev + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleTabClick(targetId: number) {
    if (targetId < step) {
      setStepError('');
      setStep(targetId);
      return;
    }
    if (targetId === 2 && validateStep(1)) {
      setStep(2);
    } else if (targetId === 3 && validateStep(1) && validateStep(2)) {
      setStep(3);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateStep(1) || !validateStep(2)) return;

    setSubmitting(true);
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

      const { error: insertErr } = await supabase.from('members').insert({
        full_name: fullName.trim(),
        stage_name: stageName.trim() || null,
        cid_number: cidNumber.trim(),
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
        payment_receipt_url: collectFees ? receiptUrl || null : null,
        payment_txn_id: collectFees ? txnId.trim() || null : null,
        is_film_professional: isFilmPro,
        status: 'pending',
        admin_notes: 'Online New Member Registration',
      });

      if (insertErr) throw insertErr;
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not submit application. Please verify all fields.'
      );
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      <div className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Online Secretariat Portal
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
          New Member Registration
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
          Complete all three steps below to register as a new member of the Film Association of Bhutan. Already registered?{' '}
          <Link
            href="/membership/directory"
            className="font-bold text-[#B45309] underline"
          >
            Find your name in the Member Directory
          </Link>{' '}
          to update your profile or renew.
        </p>

        {/* Sub-navigation */}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/membership/update-profile"
            className="rounded-lg bg-[#F3F4F7] px-3.5 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12]"
          >
            Update Profile
          </Link>
          <Link
            href="/membership/apply"
            className="rounded-lg bg-[#2C1A12] px-3.5 py-2 text-xs font-bold text-white"
          >
            New Registration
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
        {submitted ? (
          <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-xs sm:p-12">
            <span className="inline-block rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-800">
              Application Submitted ✓
            </span>
            <h2 className="mt-3 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase text-[#2C1A12]">
              Thank You, {fullName}!
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-zinc-600">
              Your new membership registration has been received by the Film Association of Bhutan Secretariat. Once verified and approved, your official FAB Member ID will appear in the Registered Member List.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/membership/directory"
                className="rounded-lg bg-[#2C1A12] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#B45309]"
              >
                View Registered Members
              </Link>
              <Link
                href="/"
                className="rounded-lg border border-zinc-300 px-5 py-2.5 text-sm font-bold text-zinc-700 hover:bg-[#F3F4F7]"
              >
                Return Home
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-10"
          >
            {/* 3-Step Wizard Tab Bar */}
            <div className="grid gap-2 rounded-xl bg-[#F3F4F7] p-1.5 sm:grid-cols-3">
              {STEPS.map((s) => {
                const isCurrent = step === s.id;
                const isDone = step > s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleTabClick(s.id)}
                    className={`rounded-lg px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
                      isCurrent
                        ? 'bg-[#2C1A12] text-white shadow-xs'
                        : isDone
                          ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                          : 'text-zinc-500 hover:text-zinc-800'
                    }`}
                  >
                    {isDone ? `✓ ${s.label}` : s.label}
                  </button>
                );
              })}
            </div>

            {(stepError || error) && (
              <p className="rounded-lg bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {stepError || error}
              </p>
            )}

            {/* STEP 1: Personal & Contact */}
            {step === 1 && (
              <div className="animate-page-enter space-y-5">
                <h2 className="font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-[#2C1A12]">
                  Step 1: Personal &amp; Contact Details
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700">
                      Full Legal Name (As per CID) *
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter full legal name"
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                    />
                  </div>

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
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700">
                      CID / License Number *
                    </label>
                    <input
                      type="text"
                      value={cidNumber}
                      onChange={(e) => setCidNumber(e.target.value)}
                      placeholder="11-digit CID"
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
                      Gender *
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
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="rounded-lg bg-[#2C1A12] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#B45309]"
                  >
                    Next: Address Details →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Permanent & Present Address */}
            {step === 2 && (
              <div className="animate-page-enter space-y-5">
                <h2 className="font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-[#2C1A12]">
                  Step 2: Permanent &amp; Present Address
                </h2>

                <div className="grid gap-4 sm:grid-cols-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700">
                      Permanent Dzongkhag *
                    </label>
                    <select
                      value={permDzongkhag}
                      onChange={(e) => setPermDzongkhag(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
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
                      Present Dzongkhag *
                    </label>
                    <select
                      value={presDzongkhag}
                      onChange={(e) => setPresDzongkhag(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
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

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStepError('');
                      setStep(1);
                    }}
                    className="rounded-lg border border-zinc-300 px-5 py-2.5 text-sm font-bold text-zinc-700 hover:bg-[#F3F4F7]"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="rounded-lg bg-[#2C1A12] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#B45309]"
                  >
                    Next: BMDB Profile &amp; Photo →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: BMDB Profile, Social Media & Photo */}
            {step === 3 && (
              <div className="animate-page-enter space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-[#2C1A12]">
                    Step 3: Public BMDB Profile &amp; Photo
                  </h2>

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
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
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
                      placeholder="e.g., Film Diploma / BA"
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
                      placeholder="e.g., 5 Years"
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700">
                    Biography &amp; Filmography Summary
                  </label>
                  <textarea
                    rows={3}
                    value={bioSummary}
                    onChange={(e) => setBioSummary(e.target.value)}
                    placeholder="Briefly list films worked on, artistic background, or production house details..."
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
                      placeholder="e.g., Best Cinematographer"
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#F9FBFC] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700">
                      Website / Portfolio (Optional)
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
                {/* Optional Social Media Links */}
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
                  hint="Clear headshot for your FAB ID & public directory profile"
                />

                {collectFees && (
                  <div className="space-y-4 rounded-xl border border-amber-200 bg-[#EEF6FF]/50 p-4">
                    <FileUploadField
                      label="Fee Payment Receipt (mBoB / Bank Transfer)"
                      folder="receipts"
                      accept="image/*,.pdf"
                      value={receiptUrl}
                      onUploaded={(url) => setReceiptUrl(url)}
                      hint="Upload screenshot or PDF of your membership fee transfer"
                    />

                    <div>
                      <label className="block text-xs font-bold text-zinc-700">
                        Payment Journal / Reference Number
                      </label>
                      <input
                        type="text"
                        value={txnId}
                        onChange={(e) => setTxnId(e.target.value)}
                        placeholder="e.g., mBoB Journal No."
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStepError('');
                      setStep(2);
                    }}
                    className="rounded-lg border border-zinc-300 px-5 py-2.5 text-sm font-bold text-zinc-700 hover:bg-[#F3F4F7]"
                  >
                    ← Back
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-[#2C1A12] px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#B45309] disabled:opacity-50"
                  >
                    {submitting
                      ? 'Submitting Registration...'
                      : 'Submit New Member Registration →'}
                  </button>
                </div>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
