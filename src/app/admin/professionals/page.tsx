import { createServerSupabase } from '@/lib/supabase/server';
import { ProfessionalsManager } from '@/components/admin/ProfessionalsManager';

export const dynamic = 'force-dynamic';

export default async function AdminProfessionalsPage() {
  const supabase = await createServerSupabase();

  const [prosRes, filmsRes, tiersRes] = await Promise.all([
    supabase
      .from('film_professionals')
      .select(`
        id,
        member_id,
        slug,
        display_name,
        professional_category,
        bio_summary,
        reported_films,
        education_level,
        professional_experience,
        profile_pic_url,
        gallery_urls,
        social_links,
        public_email,
        is_published,
        is_featured,
        members ( fab_member_id, full_name, status, reported_films ),
        film_credits (
          id,
          film_id,
          credit_role,
          character_name,
          films ( id, title, release_year )
        )
      `)
      .order('is_featured', { ascending: false })
      .order('display_name', { ascending: true }),
    supabase
      .from('films')
      .select('id, title, release_year')
      .order('release_year', { ascending: false })
      .order('title', { ascending: true }),
    supabase
      .from('membership_fee_tiers')
      .select('id, designation')
      .order('sort_order'),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
            BMDB Film Professionals Directory
          </h2>
          <p className="text-xs text-zinc-500">
            Manage public artist profiles, multi-photo galleries, social links, and filmography credits ({prosRes.data?.length ?? 0} profiles).
          </p>
        </div>
      </div>

      <ProfessionalsManager
        initialProfessionals={(prosRes.data as never[]) ?? []}
        films={filmsRes.data ?? []}
        designations={tiersRes.data ?? []}
      />
    </div>
  );
}
