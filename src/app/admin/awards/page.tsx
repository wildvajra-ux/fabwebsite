import { createServerSupabase } from '@/lib/supabase/server';
import { AwardsManager } from '@/components/admin/AwardsManager';

export const dynamic = 'force-dynamic';

export default async function AdminAwardsPage() {
  const supabase = await createServerSupabase();

  const [awardsRes, categoriesRes, filmsRes, membersRes] = await Promise.all([
    supabase
      .from('awards_festivals')
      .select(`
        id, year, event_name, awarding_agency, award_category_id, award_category,
        award_rank, winner_name, film_id, member_id, professional_id, award_image_url,
        films ( title, release_year ),
        members ( fab_member_id, full_name, film_professionals ( id ) )
      `)
      .order('year', { ascending: false })
      .order('award_rank', { ascending: true }),
    supabase
      .from('award_categories')
      .select('id, category_name, award_rank')
      .order('award_rank', { ascending: true }),
    supabase
      .from('films')
      .select('id, title, release_year')
      .order('release_year', { ascending: false }),
    supabase
      .from('members')
      .select('id, fab_member_id, full_name, stage_name, film_professionals ( id )')
      .order('fab_member_id', { ascending: true }),
  ]);

  return (
    <div className="space-y-5">
      <div className="border-b border-zinc-200 pb-4">
        <h2 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
          National Film Awards & Festivals
        </h2>
        <p className="text-xs text-zinc-500">
          Manage winners by year across all 21 official award categories, linked to films & FAB members.
        </p>
      </div>

      <AwardsManager
        initialAwards={(awardsRes.data as never[]) ?? []}
        categories={categoriesRes.data ?? []}
        films={filmsRes.data ?? []}
        members={(membersRes.data as never[]) ?? []}
      />
    </div>
  );
}
