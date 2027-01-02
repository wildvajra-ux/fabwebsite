import { createServerSupabase } from '@/lib/supabase/server';
import { ProductionCompaniesManager } from '@/components/admin/ProductionCompaniesManager';

export const dynamic = 'force-dynamic';

export default async function AdminProductionCompaniesPage() {
  const supabase = await createServerSupabase();

  const [companiesRes, membersRes, locationsRes] = await Promise.all([
    supabase
      .from('production_companies')
      .select(`
        id,
        owner_member_id,
        company_name,
        bicma_license_no,
        office_dzongkhag,
        office_address,
        contact_phone,
        contact_email,
        logo_url,
        is_active,
        members!production_companies_owner_member_id_fkey (
          id,
          fab_member_id,
          full_name,
          professional_category,
          phone
        ),
        films ( id, title, release_year )
      `)
      .order('company_name', { ascending: true }),
    supabase
      .from('members')
      .select('id, fab_member_id, full_name, professional_category, phone, email')
      .order('full_name', { ascending: true }),
    supabase
      .from('bhutan_locations')
      .select('dzongkhag')
      .order('dzongkhag'),
  ]);

  const dzongkhags = Array.from(
    new Set((locationsRes.data || []).map((l) => l.dzongkhag))
  );

  return (
    <div className="space-y-5">
      <div className="border-b border-zinc-200 pb-4">
        <h2 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
          Registered Production Houses ({companiesRes.data?.length ?? 0})
        </h2>
        <p className="text-xs text-zinc-500">
          Manage Bhutanese film production houses, BICMA licenses, and link registered FAB members as Producers / Owners.
        </p>
      </div>

      <ProductionCompaniesManager
        initialCompanies={(companiesRes.data as never[]) ?? []}
        members={membersRes.data ?? []}
        dzongkhags={dzongkhags}
      />
    </div>
  );
}
