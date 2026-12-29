'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

const GRIEVANCE_TYPES = [
  'Membership Status / Suspension Appeal',
  'BMDB Film Credits / Filmography Dispute',
  'Production / Payment / Contract Dispute',
  'National Film Awards Inquiry',
  'Code of Conduct / Welfare Complaint',
  'Other Secretariat Matter',
];

export default function GrievanceRedressalPage() {
  const supabase = useMemo(() => createClient(), []);

  const [fabMemberId, setFabMemberId] = useState('');
  const [fullName, setFullName] = useState('');
  const [cidNumber, setCidNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [grievanceType, setGrievanceType] = useState(GRIEVANCE_TYPES[0]);
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    const { error } = await supabase.from('member_grievances').insert({
      fab_member_id: fabMemberId.trim() || null,
      full_name: fullName.trim(),
      cid_number: cidNumber.trim() || null,
      phone: phone.trim(),
      email: email.trim() || null,
      grievance_type: grievanceType,
      subject: subject.trim(),
      details: details.trim(),
      status: 'pending',
    });

    if (error) {
      setErrorMsg(error.message);
      setSubmitting(false);
      return;
    }

    setSubmitted(true);
    setSubmitting(false);
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      {/* Header & Membership Sub-nav */}
      <div className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Member Welfare &amp; Appeals
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
          Grievance Redressal Portal
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
          Submit a formal appeal, membership status review, credit correction request, or welfare grievance confidentially to the Film Association of Bhutan Secretariat.
        </p>

        {/* Membership Sub-navigation */}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/membership/update-profile"
            className="rounded-lg bg-[#F3F4F7] px-3.5 py-2 text-xs font-bold text-zinc-700 transition hover:bg-[#EEF6FF] hover:text-[#2C1A12]"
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
            className="rounded-lg bg-[#2C1A12] px-3.5 py-2 text-xs font-bold text-white"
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

      {/* Form Card */}
      <div className="mx-auto mt-8 max-w-3xl">
        {submitted ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
            <h2 className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-emerald-900">
              Grievance Submitted
            </h2>
            <p className="mt-2 text-sm text-emerald-800">
              Your submission has been logged with the FAB Secretariat. Our committee will review your case and contact you via phone or email.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/membership/directory"
                className="rounded-lg bg-[#2C1A12] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#B45309]"
              >
                ← Back to Member Directory
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8"
          >
            {errorMsg && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {errorMsg}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-zinc-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">
                  FAB Member ID (if applicable)
                </label>
                <input
                  type="text"
                  value={fabMemberId}
                  onChange={(e) => setFabMemberId(e.target.value)}
                  placeholder="e.g. FAB045"
                  className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm uppercase focus:border-[#B45309] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">
                  CID Number
                </label>
                <input
                  type="text"
                  value={cidNumber}
                  onChange={(e) => setCidNumber(e.target.value)}
                  placeholder="11-digit Citizenship ID"
                  className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">
                  Mobile / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 17123456"
                  className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-zinc-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">
                  Nature of Grievance *
                </label>
                <select
                  value={grievanceType}
                  onChange={(e) => setGrievanceType(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
                >
                  {GRIEVANCE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Subject / Title *
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of your appeal or issue"
                className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Detailed Statement *
              </label>
              <textarea
                required
                rows={5}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Provide full details, dates, film titles, or supporting context..."
                className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
              />
            </div>


            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4">
              <p className="text-xs text-zinc-500">
                Handled confidentially by the FAB Secretariat.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[#B45309] px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#D97706] disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Grievance'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
