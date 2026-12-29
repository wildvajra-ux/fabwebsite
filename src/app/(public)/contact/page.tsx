'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function ContactSecretariatPage() {
  const supabase = useMemo(() => createClient(), []);

  const [clientName, setClientName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [projectDetails, setProjectDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    const { error } = await supabase.from('hire_requests').insert({
      client_name: clientName.trim(),
      organization: organization.trim() || null,
      client_email: email.trim(),
      client_phone: phone.trim() || null,
      project_description: projectDetails.trim(),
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
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-8 sm:py-14">
      <div className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Film Association of Bhutan • Secretariat
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-4xl">
          Contact &amp; Talent Booking Inquiry
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Send a production inquiry, talent booking request, or general message directly to the FAB Secretariat in Thimphu.
        </p>
      </div>

      {submitted ? (
        <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
          <h2 className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-emerald-900">
            Inquiry Received
          </h2>
          <p className="mt-2 text-sm text-emerald-800">
            Thank you. The Film Association of Bhutan Secretariat has received your message and will respond shortly.
          </p>
          <Link
            href="/professionals"
            className="mt-5 inline-block rounded-lg bg-[#2C1A12] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#B45309]"
          >
            ← Back to Film Professionals
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8"
        >
          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Your Full Name *
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Tashi Dorji"
                className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Production House / Organization
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g. Druk Films / Agency"
                className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Phone / WhatsApp Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+975 17..."
                className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700">
              Inquiry / Talent Booking Details *
            </label>
            <textarea
              required
              rows={4}
              value={projectDetails}
              onChange={(e) => setProjectDetails(e.target.value)}
              placeholder="Specify the professional(s) you wish to hire, shoot dates, or your inquiry for the FAB Secretariat..."
              className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#B45309] py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#D97706] disabled:opacity-50"
          >
            {submitting ? 'Sending Inquiry...' : 'Submit Inquiry to FAB Secretariat'}
          </button>
        </form>
      )}
    </div>
  );
}
