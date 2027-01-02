import { createServerSupabase } from '@/lib/supabase/server';
import { FilmsManager } from '@/components/admin/FilmsManager';

export const dynamic = 'force-dynamic';

export default async function AdminFilmsPage() {
  const supabase = await createServerSupabase();

  const [filmsRes, companiesRes, prosRes, tiersRes] = await Promise.all([
    supabase
      .from('films')
      .select(`
        id, slug, title, release_year, genres, language, release_status, is_featured,
        synopsis, poster_url, additional_posters, youtube_trailer_url, production_company_id,
        production_companies ( company_name ),
        film_credits ( id, professional_id, credit_role, character_name )
      `)
      .order('release_year', { ascending: false })
      .order('title'),
    supabase
      .from('production_companies')
      .select('id, company_name, members!production_companies_owner_member_id_fkey ( full_name )')
      .order('company_name'),
    supabase
      .from('film_professionals')
      .select('id, display_name, professional_category')
      .order('display_name'),
    supabase
      .from('membership_fee_tiers')
      .select('id, designation')
      .order('sort_order'),
  ]);

  const formattedCompanies = (companiesRes.data || []).map((c: any) => {
    const owner = Array.isArray(c.members) ? c.members[0] : c.members;
    return {
      id: c.id,
      company_name: owner?.full_name
        ? `${c.company_name} (Producer: ${owner.full_name})`
        : c.company_name,
    };
  });

  return (
    <div className="space-y-5">
      <div className="border-b border-zinc-200 pb-4">
        <h2 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
          BMDB Films Catalog (1989 – Future)
        </h2>
        <p className="text-xs text-zinc-500">
          Add, edit, or remove Bhutanese films, multiple posters (up to 3), trailers, and cast/crew credits.
        </p>
      </div>

      <FilmsManager
        initialFilms={(filmsRes.data as never[]) ?? []}
        companies={formattedCompanies}
        professionals={prosRes.data ?? []}
        designations={tiersRes.data ?? []}
      />
    </div>
  );
}
