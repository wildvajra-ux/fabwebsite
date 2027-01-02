import Link from 'next/link';
import { createServerSupabase } from '@/lib/supabase/server';
import { MembersDirectory } from '@/components/admin/MembersDirectory';

export const dynamic = 'force-dynamic';

export default async function AdminMembersPage() {
  const supabase = await createServerSupabase();

  const [membersRes, typesRes, categoriesRes] = await Promise.all([
    supabase
      .from('members')
      .select(`
        id, fab_member_id, full_name, stage_name, cid_number, phone, email,
        status, expiry_date, passport_photo_url, professional_category,
        reported_films, social_links, admin_notes,
        membership_type_id, member_category_id, production_company_id,
        membership_types ( name, code ),
        member_categories ( name, code ),
        film_professionals ( id, is_featured, is_published ),
        production_companies!members_production_company_id_fkey ( id, company_name, bicma_license_no )
      `)
      .order('created_at', { ascending: false }),
    supabase.from('membership_types').select('id, name, code').order('sort_order'),
    supabase.from('member_categories').select('id, name, code').order('sort_order'),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
            Members Directory
          </h2>
          <p className="text-xs text-zinc-500">
            Manage all {membersRes.data?.length ?? 0} registered FAB members across status tiers, production companies &amp; BMDB profiles.
          </p>
        </div>
        <Link
          href="/admin/members/new"
          className="rounded-xl bg-amber-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-amber-800 sm:text-sm"
        >
          + Register Member
        </Link>
      </div>

      <MembersDirectory
        initialMembers={(membersRes.data as never[]) ?? []}
        membershipTypes={typesRes.data ?? []}
        categories={categoriesRes.data ?? []}
      />
    </div>
  );
}
