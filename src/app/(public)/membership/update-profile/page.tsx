'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { verifyMemberForUpdateAction } from '@/app/(public)/membership/actions';
import {
  MemberApplicationForm,
  MemberFormInitialData,
} from '@/components/public/MemberApplicationForm';

function UpdateProfileContent() {
  const searchParams = useSearchParams();
  const preselectedName = searchParams.get('name') || '';

  const [cidInput, setCidInput] = useState('');
  const [secondFactor, setSecondFactor] = useState('');
  const [needsSecondCheck, setNeedsSecondCheck] = useState(false);
  const [member, setMember] = useState<MemberFormInitialData | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');

  async function handleVerifyCid(e: React.FormEvent) {
    e.preventDefault();
    const cleanCid = cidInput.replace(/\s+/g, '');
    if (!/^\d{11}$/.test(cleanCid)) {
      setError('Please enter a valid 11-digit Citizenship Identity (CID) number.');
      return;
    }

    if (needsSecondCheck && !secondFactor.trim()) {
      setError('Please enter your registered Phone Number or Date of Birth to continue.');
      return;
    }

    setVerifying(true);
    setError('');

    const res = await verifyMemberForUpdateAction(
      cleanCid,
      needsSecondCheck ? secondFactor : undefined
    );

    setVerifying(false);

    if (res?.requiresSecondCheck) {
      setNeedsSecondCheck(true);
      if (res.error) setError(res.error);
      return;
    }

    if (res?.error || !res?.member) {
      setError(res?.error || 'Unable to verify CID right now.');
      return;
    }

    setMember(res.member as MemberFormInitialData);
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12">
      {/* Clean Header without Redundant Sub-Nav Pills */}
      <div className="border-b border-zinc-200 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-semibold text-zinc-500"
          >
            <Link href="/" className="hover:text-[#2C1A12]">
              Home
            </Link>
            <span>/</span>
            <Link href="/membership/directory" className="hover:text-[#2C1A12]">
              Membership
            </Link>
            <span>/</span>
            <span className="font-bold uppercase tracking-wider text-[#B45309]">
              Update Profile
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <a
              href={encodeURI('/downloads/TOR members (Draft).pdf')}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#9A3412] underline decoration-amber-400/70 underline-offset-4 transition hover:text-[#B45309]"
            >
              Member TOR (PDF) ↗
            </a>
            <span className="text-zinc-300">|</span>
            <Link
              href="/membership/directory"
              className="text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-[#B45309]"
            >
              Registered Member List
            </Link>
            <span className="text-zinc-300">|</span>
            <Link
              href="/membership/apply"
              className="text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-[#B45309]"
            >
              New Registration
            </Link>
          </div>
        </div>

        <div className="mt-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-4xl">
              Update Your Member Profile
            </h1>
            <p className="mt-1 text-xs text-zinc-600 sm:text-sm">
              Verify your registered 11-digit CID number to update your official FAB member details, address, and public BMDB profile.
            </p>
          </div>

          {member && (
            <div className="flex items-center gap-2.5 self-start sm:self-end">
              <span className="rounded bg-[#EEF6FF] px-2.5 py-1 font-mono text-xs font-bold text-[#B45309]">
                {member.fab_member_id || 'VERIFIED MEMBER'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setMember(null);
                  setCidInput('');
                  setSecondFactor('');
                  setNeedsSecondCheck(false);
                  setError('');
                }}
                className="rounded border border-zinc-300 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:bg-[#F3F4F7]"
              >
                Switch CID
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        {!member ? (
          /* Compact CID Verification Card */
          <form
            onSubmit={handleVerifyCid}
            className="mx-auto max-w-md space-y-4 rounded-xl border border-zinc-300 bg-white p-6 shadow-2xs sm:p-8"
          >
            <div>
              {preselectedName && (
                <div className="mb-2.5 inline-flex items-center gap-1.5 rounded bg-amber-50 px-2.5 py-1 text-xs font-bold text-[#9A3412] ring-1 ring-amber-200">
                  <span>Selected Member:</span>
                  <span>{preselectedName}</span>
                </div>
              )}
              <h2 className="font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-[#2C1A12]">
                Verify Your CID Number
              </h2>
              <p className="mt-1 text-xs text-zinc-600">
                Enter your registered 11-digit CID number to load your profile.
              </p>
            </div>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="cid-lookup"
                  className="text-xs font-bold text-zinc-700"
                >
                  Citizenship Identity (CID) Number <span className="text-red-600">*</span>
                </label>
                <span className="font-mono text-[10px] text-zinc-400">
                  {cidInput.length}/11
                </span>
              </div>
              <input
                id="cid-lookup"
                type="text"
                inputMode="numeric"
                maxLength={11}
                required
                value={cidInput}
                onChange={(e) => {
                  setCidInput(e.target.value.replace(/\D/g, ''));
                  setNeedsSecondCheck(false);
                  setSecondFactor('');
                  setError('');
                }}
                placeholder="Enter 11-digit CID number"
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAF8F5] px-3.5 py-2.5 font-mono text-base tracking-wider focus:border-[#B45309] focus:bg-white focus:outline-none sm:text-sm"
              />
            </div>

            {needsSecondCheck && (
              <div className="space-y-1.5 rounded-lg border border-amber-200 bg-amber-50/70 p-3">
                <label
                  htmlFor="second-factor"
                  className="block text-xs font-bold text-amber-950"
                >
                  Additional Verification Required <span className="text-red-600">*</span>
                </label>
                <p className="text-[11px] text-amber-900">
                  This profile has already been updated once. Enter your{' '}
                  <strong>registered 8-digit Phone Number</strong> or{' '}
                  <strong>Date of Birth (YYYY-MM-DD)</strong> to confirm your identity.
                </p>
                <input
                  id="second-factor"
                  type="text"
                  required
                  value={secondFactor}
                  onChange={(e) => {
                    setSecondFactor(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g. 17123456 or 1990-05-15"
                  className="mt-1 w-full rounded-lg border border-amber-300 bg-white px-3.5 py-2 font-mono text-base focus:border-[#B45309] focus:outline-none sm:text-sm"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={verifying}
              className="w-full rounded-lg bg-[#2C1A12] py-2.5 text-xs font-bold text-amber-300 shadow-2xs transition hover:bg-[#B45309] hover:text-white disabled:opacity-50 sm:text-sm"
            >
              {verifying ? 'Verifying...' : 'Verify & Load My Profile \u2192'}
            </button>
          </form>
        ) : (
          /* Reuse the Exact Same 3-Column Form in Update Mode */
          <MemberApplicationForm mode="update" initialData={member} />
        )}
      </div>
    </div>
  );
}

export default function UpdateMemberProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 py-12 text-center text-xs text-zinc-500">
          Loading member verification portal...
        </div>
      }
    >
      <UpdateProfileContent />
    </Suspense>
  );
}
