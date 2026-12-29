'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function HireTalentForm({
  professionalId,
  professionalName,
}: {
  professionalId: string;
  professionalName: string;
}) {
  const [clientName, setClientName] = useState('');
  const [organization, setOrganization] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [projectType, setProjectType] = useState('Feature Film / Series');
  const [projectDetails, setProjectDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const supabase = createClient();
      const { error: insertErr } = await supabase.from('hire_requests').insert({
        professional_id: professionalId,
        client_name: clientName.trim(),
        organization_name: organization.trim() || null,
        client_email: clientEmail.trim(),
        client_phone: clientPhone.trim() || null,
        project_type: projectType,
        project_details: projectDetails.trim(),
        status: 'pending',
      });

      if (insertErr) throw insertErr;
      setSubmitted(true);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send inquiry right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-6 text-emerald-950">
        <p className="font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-emerald-900">
          Hire Inquiry Sent ✓
        </p>
        <p className="mt-2 text-sm leading-relaxed text-emerald-800">
          Your booking request for <strong>{professionalName}</strong> has been logged with the Film Association of Bhutan Secretariat. Our team will coordinate and reach out shortly.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setProjectDetails('');
          }}
          className="mt-4 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-900"
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-amber-500/30 bg-[#2C1A12] p-6 text-white shadow-sm"
    >
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
          Official FAB Booking Desk
        </span>
        <h2 className="mt-1 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-white">
          Hire {professionalName}
        </h2>
        <p className="mt-1 text-xs text-amber-100/75">
          For films, advertisements, corporate videos, and government media productions.
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-red-500/20 px-3 py-2 text-xs text-red-200">
          {error}
        </p>
      )}

      <div>
        <label className="block text-xs font-semibold text-amber-100">
          Your Name *
        </label>
        <input
          type="text"
          required
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          placeholder="Full name"
          className="mt-1 w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-amber-100/40 focus:border-amber-400 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-amber-100">
          Company / Ministry / Agency
        </label>
        <input
          type="text"
          value={organization}
          onChange={(e) => setOrganization(e.target.value)}
          placeholder="Optional organization name"
          className="mt-1 w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-amber-100/40 focus:border-amber-400 focus:outline-none"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-amber-100">
            Email *
          </label>
          <input
            type="email"
            required
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-amber-100/40 focus:border-amber-400 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-amber-100">
            Phone (Bhutan / Int.)
          </label>
          <input
            type="tel"
            value={clientPhone}
            onChange={(e) => setClientPhone(e.target.value)}
            placeholder="+975 ..."
            className="mt-1 w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-amber-100/40 focus:border-amber-400 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-amber-100">
          Project Type
        </label>
        <select
          value={projectType}
          onChange={(e) => setProjectType(e.target.value)}
          className="mt-1 w-full rounded-lg border border-white/15 bg-[#3A241A] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
        >
          <option value="Feature Film / Series">Feature Film / Series</option>
          <option value="Commercial / Advertisement">Commercial / Advertisement</option>
          <option value="Government / NGO Documentary">Government / NGO Documentary</option>
          <option value="Music Video / Event">Music Video / Event</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-amber-100">
          Project Dates &amp; Brief *
        </label>
        <textarea
          rows={3}
          required
          value={projectDetails}
          onChange={(e) => setProjectDetails(e.target.value)}
          placeholder="Describe your shoot dates, location, and role requirements..."
          className="mt-1 w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-amber-100/40 focus:border-amber-400 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-[#B45309] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#D97706] disabled:opacity-50"
      >
        {submitting ? 'Sending Request...' : 'Submit Hire Request →'}
      </button>
    </form>
  );
}
