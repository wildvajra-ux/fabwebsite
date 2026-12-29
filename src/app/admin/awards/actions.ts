'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';

export interface AwardPayload {
  year: number;
  event_name: string;
  awarding_agency: string;
  award_category_id: string;
  award_category: string;
  award_rank: number;
  winner_name: string;
  film_id?: string | null;
  member_id?: string | null;
  professional_id?: string | null;
  award_image_url?: string;
}

export async function saveAwardAction(payload: AwardPayload, awardId?: string) {
  const supabase = await createServerSupabase();

  const row = {
    year: Number(payload.year),
    event_name: payload.event_name.trim(),
    awarding_agency: payload.awarding_agency.trim() || 'Film Association of Bhutan',
    award_category_id: payload.award_category_id,
    award_category: payload.award_category,
    award_rank: payload.award_rank,
    winner_name: payload.winner_name.trim(),
    film_id: payload.film_id || null,
    member_id: payload.member_id || null,
    professional_id: payload.professional_id || null,
    award_image_url: payload.award_image_url || null,
  };

  if (awardId) {
    const { error } = await supabase.from('awards_festivals').update(row).eq('id', awardId);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from('awards_festivals').insert(row);
    if (error) return { error: error.message };
  }

  revalidatePath('/admin/awards');
  revalidatePath('/awards');
  revalidatePath('/bmdb/films');
  return { success: true };
}

export async function deleteAwardAction(awardId: string) {
  const supabase = await createServerSupabase();
  const { error } = await supabase.from('awards_festivals').delete().eq('id', awardId);
  if (error) return { error: error.message };

  revalidatePath('/admin/awards');
  revalidatePath('/awards');
  return { success: true };
}
