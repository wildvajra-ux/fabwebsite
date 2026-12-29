import type { Metadata } from 'next';
import Link from 'next/link';
import { ScrollReveal } from '@/components/public/ScrollReveal';

export const metadata: Metadata = {
  title: 'Membership Guide, Fee Structure & TOR',
  description:
    'Official Membership Guide, eligibility criteria, New Member & Annual Renewal Fee schedule, and Terms of Reference (TOR) for the Film Association of Bhutan.',
};

const FEE_SCHEDULE = [
  {
    category: 'Individual Artist / Technician (General)',
    newFee: 'Nu. 1,500',
    renewalFee: 'Nu. 1,000 / year',
    eligibility: 'Actors, crew, editors, sound engineers, makeup & costume artists',
  },
  {
    category: 'Director / Producer / Screenwriter',
    newFee: 'Nu. 2,500',
    renewalFee: 'Nu. 1,500 / year',
    eligibility: 'Credited film directors, executive producers, and scriptwriters',
  },
  {
    category: 'Registered Production House / Studio',
    newFee: 'Nu. 5,000',
    renewalFee: 'Nu. 3,000 / year',
    eligibility: 'Licensed Bhutanese film & media production companies',
  },
  {
    category: 'Student / Emerging Filmmaker',
    newFee: 'Nu. 500',
    renewalFee: 'Nu. 300 / year',
    eligibility: 'Enrolled media/film students with valid institutional ID',
  },
];

export default function MembershipGuidePage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      <div className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Governance, Eligibility &amp; Fee Schedule
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
          Membership Guide &amp; TOR
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
          Review membership categories, annual fee structures, rights, and Terms of Reference (TOR) before submitting an application.
        </p>

        {/* Sub-nav */}
        <div className="mt-6 flex flex-wrap gap-2">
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
            className="rounded-lg bg-[#2C1A12] px-3.5 py-2 text-xs font-bold text-white"
          >
            Membership Guide &amp; TOR
          </Link>
        </div>
      </div>

      {/* Centered Fee Schedule Table */}
      <ScrollReveal>
        <section aria-labelledby="fees-heading" className="mx-auto mt-10 max-w-4xl">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
              Official Dues Structure
            </span>
            <h2
              id="fees-heading"
              className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-[#2C1A12] sm:text-3xl"
            >
              New Member &amp; Renewal Fees
            </h2>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#2C1A12] text-xs font-bold uppercase tracking-wider text-amber-300">
                  <tr>
                    <th className="px-5 py-4">Membership Category</th>
                    <th className="px-5 py-4">New Registration</th>
                    <th className="px-5 py-4">Annual Renewal</th>
                    <th className="px-5 py-4">Eligibility</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {FEE_SCHEDULE.map((row) => (
                    <tr key={row.category} className="hover:bg-[#EEF6FF]/40">
                      <td className="px-5 py-4 font-bold text-[#2C1A12]">
                        {row.category}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#B45309]">
                        {row.newFee}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-zinc-800">
                        {row.renewalFee}
                      </td>
                      <td className="px-5 py-4 text-xs text-zinc-600">
                        {row.eligibility}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Terms of Reference (TOR) */}
      <ScrollReveal>
        <section
          aria-labelledby="tor-heading"
          className="mx-auto mt-12 max-w-4xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-10"
        >
          <h2
            id="tor-heading"
            className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-[#2C1A12]"
          >
            Terms of Reference (TOR) &amp; Code of Conduct
          </h2>

          <div className="mt-4 space-y-4 text-sm leading-relaxed text-zinc-700">
            <p>
              <strong>1. Eligibility &amp; Verification:</strong> Membership is open to Bhutanese citizens and registered Bhutanese production entities actively engaged in filmmaking, acting, screenwriting, cinematography, sound, editing, or allied film crafts.
            </p>
            <p>
              <strong>2. Ethical &amp; Cultural Standards:</strong> All registered members agree to uphold professional workplace standards, honor signed production contracts, and respect Bhutan’s cultural heritage and copyright laws.
            </p>
            <p>
              <strong>3. Annual Renewal &amp; Standing:</strong> Membership renewals are due annually. Active standing grants voting rights at the Annual General Meeting (AGM), eligibility for National Film Awards nominations, and public listing in the FAB Hire Talent Directory.
            </p>
            <p>
              <strong>4. Dispute &amp; Grievance Resolution:</strong> Members may submit contract, remuneration, or workplace disputes through the confidential FAB Grievance Redressal mechanism for mediation.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-6">
            <Link
              href="/downloads"
              className="text-sm font-bold text-[#2C1A12] hover:text-[#B45309] hover:underline"
            >
              Download Signed TOR PDF →
            </Link>
            <Link
              href="/membership/apply"
              className="rounded-lg bg-[#B45309] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#D97706]"
            >
              Proceed to Apply / Renew →
            </Link>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
