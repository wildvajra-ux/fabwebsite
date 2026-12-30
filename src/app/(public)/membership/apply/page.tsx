import type { Metadata } from 'next';
import Link from 'next/link';
import { createServerSupabase } from '@/lib/supabase/server';
import { MemberApplicationForm } from '@/components/public/MemberApplicationForm';


export const metadata: Metadata = {
  title: 'New Member Registration — Film Association of Bhutan',
  description:
    'Register online as a new member of the Film Association of Bhutan (FAB) and publish your profile to the Bhutan Movie Database (BMDB).',
};

export default async function ApplyNewMembershipPage() {
  const supabase = await createServerSupabase();
  const { data: locations } = await supabase
    .from('bhutan_locations')
    .select('dzongkhag, name')
    .order('name');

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
              New Registration
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <a
              href={encodeURI('/downloads/TOR members (Draft).pdf')}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#9A3412] underline decoration-amber-400/70 underline-offset-4 transition hover:text-[#B45309]"
            >
              Member TOR (PDF) &#8599;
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
              href="/membership/update-profile"
              className="text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-[#B45309]"
            >
              Update Existing Profile
            </Link>
          </div>

        </div>

        <div className="mt-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-4xl">
              New Member Registration
            </h1>
            <p className="mt-1 text-xs text-zinc-600 sm:text-sm">
              Complete the 3-column application below. Already registered?{' '}
              <Link
                href="/membership/directory"
                className="font-bold text-[#B45309] underline underline-offset-2"
              >
                Find your name in the Member Directory
              </Link>{' '}
              to update or renew.
            </p>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 self-start rounded bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-[#9A3412] ring-1 ring-amber-200 sm:self-end">
            <span className="text-red-600">*</span> Required fields
          </span>
        </div>
      </div>

      <div className="mt-5">
        <MemberApplicationForm mode="apply" initialLocations={locations ?? []} />
      </div>
    </div>
  );
}
