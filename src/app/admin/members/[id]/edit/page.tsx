import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createServerSupabase } from '@/lib/supabase/server';
import { MemberRegistrationForm } from '@/components/admin/MemberRegistrationForm';

export const dynamic = 'force-dynamic';

export default async function EditMemberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabase();

  const [memberRes, companyRes, typesRes, categoriesRes, tiersRes, locationsRes] =
    await Promise.all([
      supabase
        .from('members')
        .select('*, film_professionals ( is_featured )')
        .eq('id', id)
        .single(),
      supabase
        .from('production_companies')
        .select('company_name, bicma_license_no')
        .eq('owner_member_id', id)
        .maybeSingle(),
      supabase.from('membership_types').select('*').order('sort_order'),
      supabase.from('member_categories').select('*').order('sort_order'),
      supabase.from('membership_fee_tiers').select('*').order('sort_order'),
      supabase
        .from('bhutan_locations')
        .select('id, dzongkhag, region, location_type, name')
        .order('dzongkhag')
        .order('name'),
    ]);

  if (!memberRes.data) notFound();

  const proRecord = Array.isArray(memberRes.data.film_professionals)
    ? memberRes.data.film_professionals[0]
    : memberRes.data.film_professionals;

  const initialData = {
    ...memberRes.data,
    is_featured: Boolean(proRecord?.is_featured),
    company_name: companyRes.data?.company_name || '',
    bicma_license_no: companyRes.data?.bicma_license_no || '',
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3">
        <div>
          <span className="inline-flex items-center rounded bg-amber-100 px-2 py-0.5 font-mono text-xs font-bold text-amber-900">
            {memberRes.data.fab_member_id}
          </span>
          <h2 className="mt-1 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase tracking-tight text-[#2C1A12]">
            Edit Member: {memberRes.data.full_name}
          </h2>
        </div>
        <Link
          href="/admin/members"
          className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-bold text-zinc-700 hover:bg-zinc-50"
        >
          ← Back to Directory
        </Link>
      </div>

      <MemberRegistrationForm
        membershipTypes={typesRes.data ?? []}
        categories={categoriesRes.data ?? []}
        feeTiers={tiersRes.data ?? []}
        locations={locationsRes.data ?? []}
        initialData={initialData}
      />
    </div>
  );
}
