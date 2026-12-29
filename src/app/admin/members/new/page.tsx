import { createServerSupabase } from '@/lib/supabase/server';
import { MemberRegistrationForm } from '@/components/admin/MemberRegistrationForm';

export const dynamic = 'force-dynamic';

export default async function NewMemberPage() {
  const supabase = await createServerSupabase();

  const [typesRes, categoriesRes, tiersRes, locationsRes] = await Promise.all([
    supabase.from('membership_types').select('*').order('sort_order'),
    supabase.from('member_categories').select('*').order('sort_order'),
    supabase.from('membership_fee_tiers').select('*').order('sort_order'),
    supabase
      .from('bhutan_locations')
      .select('id, dzongkhag, region, location_type, name')
      .order('dzongkhag')
      .order('name'),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 border-b border-zinc-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
            Auto-ID: FAB01 → FAB250+
          </span>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
            Register New FAB Member
          </h2>
          <p className="text-xs text-zinc-500 sm:text-sm">
            Populates Member Registry, Payment Ledger & Public BMDB Profile.
          </p>
        </div>
      </div>

      <MemberRegistrationForm
        membershipTypes={typesRes.data ?? []}
        categories={categoriesRes.data ?? []}
        feeTiers={tiersRes.data ?? []}
        locations={locationsRes.data ?? []}
      />
    </div>
  );
}

