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

type FieldErrors = Record<string, string>;

export default function GrievanceRedressalPage() {
  const supabase = useMemo(() => createClient(), []);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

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

  function clearError(field: string) {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function validateForm(): boolean {
    const errors: FieldErrors = {};

    if (!fullName.trim()) errors.fullName = 'Required';

    const cleanCid = cidNumber.replace(/\s+/g, '');
    if (cleanCid && !/^\d{11}$/.test(cleanCid)) {
      errors.cidNumber = 'Must be 11 digits';
    }

    const cleanPhone = phone.replace(/[\s\-+]/g, '');
    if (!cleanPhone || !/^(975)?(17|77)\d{6}$/.test(cleanPhone)) {
      errors.phone = 'Valid 17/77 number required';
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Invalid email format';
    }

    if (!subject.trim()) errors.subject = 'Required';
    if (!details.trim()) errors.details = 'Required';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');

    if (!validateForm()) {
      setErrorMsg('Please complete the highlighted fields before submitting.');
      return;
    }

    setSubmitting(true);

    const { error } = await supabase.from('member_grievances').insert({
      fab_member_id: fabMemberId.trim().toUpperCase() || null,
      full_name: fullName.trim(),
      cid_number: cidNumber.replace(/\s+/g, '') || null,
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const inputBase =
    'mt-1 w-full rounded-lg border bg-[#FAF8F5] px-3 py-2 text-xs text-zinc-900 transition focus:bg-white focus:outline-none sm:text-sm';
  const inputNormal = `${inputBase} border-zinc-300 focus:border-[#B45309]`;
  const inputError = `${inputBase} border-red-400 bg-red-50/40 focus:border-red-600`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Grievance Redressal Portal — Film Association of Bhutan',
    description:
      'Confidential appeal, credit dispute, and member welfare grievance portal of the Film Association of Bhutan Secretariat.',
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Clean Pill-Free Header */}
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
              Grievance Redressal
            </span>
          </nav>

          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link
              href="/membership/directory"
              className="text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-[#B45309]"
            >
              Registered Member List
            </Link>
            <span className="text-zinc-300">|</span>
            <Link
              href="/membership/guide"
              className="text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-[#B45309]"
            >
              Membership TOR
            </Link>
          </div>
        </div>

        <div className="mt-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-4xl">
              Grievance Redressal Portal
            </h1>
            <p className="mt-1 max-w-2xl text-xs text-zinc-600 sm:text-sm">
              Submit a formal appeal, membership status review, credit correction request, or welfare grievance confidentially to the FAB Secretariat.
            </p>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200 sm:self-end">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Confidential Secretariat Review
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-6">
        {submitted ? (
          <div className="mx-auto max-w-2xl rounded-xl border border-emerald-200 bg-white p-8 text-center shadow-2xs sm:p-10">
            <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              Case Logged &#10003;
            </span>
            <h2 className="mt-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-[#2C1A12] sm:text-3xl">
              Grievance Submitted
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-zinc-600 sm:text-sm">
              Your submission has been confidentially logged with the FAB Secretariat. Our welfare and mediation committee will review your case and reach out via phone or email.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/membership/directory"
                className="rounded-lg bg-[#2C1A12] px-5 py-2 text-xs font-bold text-amber-300 transition hover:bg-[#B45309] hover:text-white"
              >
                &larr; Back to Member Directory
              </Link>
              <Link
                href="/"
                className="rounded-lg border border-zinc-300 px-5 py-2 text-xs font-bold text-zinc-700 hover:bg-[#F3F4F7]"
              >
                Return Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-12">
            {/* Left Panel (4 Cols): Process & Direct Secretariat Assurance */}
            <aside className="overflow-hidden rounded-xl border border-[#4A3228] bg-[#2C1A12] text-amber-50/90 shadow-2xs lg:col-span-4">
              <div className="h-1.5 w-full bg-gradient-to-r from-[#B45309] via-[#F59E0B] to-[#991B1B]" />
              <div className="space-y-5 p-5 sm:p-6">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                    How It Works
                  </span>
                  <h2 className="mt-1 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-white">
                    Secretariat Redressal Process
                  </h2>
                </div>

                <ol className="space-y-3.5 text-xs">
                  <li className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/20 font-mono text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/40">
                      1
                    </span>
                    <div>
                      <p className="font-bold text-white">Confidential Intake</p>
                      <p className="mt-0.5 text-amber-100/75">
                        Your appeal is routed directly to the FAB Executive Secretariat without public visibility.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/20 font-mono text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/40">
                      2
                    </span>
                    <div>
                      <p className="font-bold text-white">Committee Assessment</p>
                      <p className="mt-0.5 text-amber-100/75">
                        Relevant records, BMDB credits, or contract terms are verified under FAB Terms of Reference.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/20 font-mono text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/40">
                      3
                    </span>
                    <div>
                      <p className="font-bold text-white">Mediation &amp; Resolution</p>
                      <p className="mt-0.5 text-amber-100/75">
                        The Secretariat contacts you directly via phone or email with next steps or hearing dates.
                      </p>
                    </div>
                  </li>
                </ol>

                <div className="space-y-1.5 border-t border-white/15 pt-4 text-xs">
                  <p className="font-bold uppercase tracking-wider text-amber-400 text-[10px]">
                    Urgent Secretariat Helpline
                  </p>
                  <p>
                    Tel:{' '}
                    <a href="tel:+97502333779" className="font-semibold text-white hover:text-amber-300">
                      +975 02 333779
                    </a>
                  </p>
                  <p className="break-all">
                    Email:{' '}
                    <a
                      href="mailto:filmassociationofbhutan2020@gmail.com"
                      className="font-semibold text-white hover:text-amber-300"
                    >
                      filmassociationofbhutan2020@gmail.com
                    </a>
                  </p>
                </div>
              </div>
            </aside>

            {/* Right Panel (8 Cols): Compact 3-Column Grievance Form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="overflow-hidden rounded-xl border border-zinc-300 bg-white shadow-2xs lg:col-span-8"
            >
              <div className="flex items-center justify-between border-b border-zinc-200 bg-[#2C1A12] px-5 py-3">
                <h2 className="font-[family-name:var(--font-oswald)] text-base font-bold uppercase tracking-wide text-amber-300">
                  Formal Appeal &amp; Grievance Form
                </h2>
                <span className="text-[11px] font-medium text-amber-100/80">
                  <span className="text-red-400">*</span> Required fields
                </span>
              </div>

              <div className="space-y-4 p-5">
                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700"
                  >
                    {errorMsg}
                  </div>
                )}

                {/* Row 1: 3-Column Identity & Contact Grid */}
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-zinc-700">
                        Full Name <span className="text-red-600">*</span>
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
                      placeholder="Your full name"
                      className={fieldErrors.fullName ? inputError : inputNormal}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700">
                      FAB Member ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={fabMemberId}
                      onChange={(e) => setFabMemberId(e.target.value)}
                      placeholder="e.g. FAB045"
                      className={`font-mono uppercase ${inputNormal}`}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-zinc-700">
                        CID Number (Optional)
                      </label>
                      <span className="font-mono text-[10px] text-zinc-400">
                        {cidNumber.length}/11
                      </span>
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={11}
                      value={cidNumber}
                      onChange={(e) => {
                        setCidNumber(e.target.value.replace(/\D/g, ''));
                        clearError('cidNumber');
                      }}
                      placeholder="11-digit CID"
                      className={`font-mono ${fieldErrors.cidNumber ? inputError : inputNormal}`}
                    />
                    {fieldErrors.cidNumber && (
                      <p className="mt-1 text-[11px] font-medium text-red-600">
                        {fieldErrors.cidNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700">
                      Mobile / WhatsApp <span className="text-red-600">*</span>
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
                      <p className="mt-1 text-[11px] font-medium text-red-600">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-zinc-700">
                        Email Address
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

                  <div>
                    <label className="block text-xs font-bold text-zinc-700">
                      Nature of Grievance <span className="text-red-600">*</span>
                    </label>
                    <select
                      value={grievanceType}
                      onChange={(e) => setGrievanceType(e.target.value)}
                      className={inputNormal}
                    >
                      {GRIEVANCE_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {/* Row 2: Subject */}
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-zinc-700">
                      Subject / Title <span className="text-red-600">*</span>
                    </label>
                    {fieldErrors.subject && (
                      <span className="text-[10px] font-semibold text-red-600">
                        {fieldErrors.subject}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      clearError('subject');
                    }}
                    placeholder="Brief summary of your appeal or issue"
                    className={fieldErrors.subject ? inputError : inputNormal}
                  />
                </div>

                {/* Row 3: Detailed Statement */}
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-zinc-700">
                      Detailed Statement <span className="text-red-600">*</span>
                    </label>
                    {fieldErrors.details && (
                      <span className="text-[10px] font-semibold text-red-600">
                        {fieldErrors.details}
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={4}
                    value={details}
                    onChange={(e) => {
                      setDetails(e.target.value);
                      clearError('details');
                    }}
                    placeholder="Provide full details, dates, film titles, or supporting context..."
                    className={fieldErrors.details ? inputError : inputNormal}
                  />
                </div>
              </div>

              {/* Compact Bottom Submit Strip */}
              <div className="flex flex-col items-center justify-between gap-3 border-t border-zinc-200 bg-[#F5F0EB] px-5 py-3.5 sm:flex-row">
                <p className="text-xs text-[#5C4438]">
                  Handled strictly in confidence by the FAB Secretariat.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full shrink-0 rounded-lg bg-[#2C1A12] px-6 py-2.5 text-xs font-bold text-amber-300 shadow-2xs transition hover:bg-[#B45309] hover:text-white disabled:opacity-50 sm:w-auto sm:text-sm"
                >
                  {submitting ? 'Submitting...' : 'Submit Grievance \u2192'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
