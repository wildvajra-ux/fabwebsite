'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';

export interface FilmPayload {
  title: string;
  release_year: number;
  genres: string[];
  language: string;
  release_status: string;
  is_featured?: boolean;
  synopsis?: string;
  poster_url?: string;
  youtube_trailer_url?: string;
  production_company_id?: string | null;
  credits: {
    professional_id: string;
    credit_role: string;
    character_name?: string;
  }[];
}

export async function saveFilmAction(payload: FilmPayload, filmId?: string) {
  const supabase = await createServerSupabase();

  const baseSlug = payload.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const slug = `${baseSlug}-${payload.release_year}`;

  const filmData = {
    slug,
    title: payload.title.trim(),
    release_year: Number(payload.release_year),
    genres: payload.genres,
    language: payload.language || 'Dzongkha',
    release_status: payload.release_status || 'archive',
    is_featured: Boolean(payload.is_featured),
    synopsis: payload.synopsis?.trim() || null,
    poster_url: payload.poster_url || null,
    youtube_trailer_url: payload.youtube_trailer_url?.trim() || null,
    production_company_id: payload.production_company_id || null,
    updated_at: new Date().toISOString(),
  };

  let targetFilmId = filmId;

  if (filmId) {
    const { error } = await supabase.from('films').update(filmData).eq('id', filmId);
    if (error) return { error: error.message };
  } else {
    const { data, error } = await supabase
      .from('films')
      .insert(filmData)
      .select('id')
      .single();
    if (error || !data) return { error: error?.message || 'Failed to save film.' };
    targetFilmId = data.id;
  }

  // Sync Cast & Crew credits
  if (targetFilmId) {
    await supabase.from('film_credits').delete().eq('film_id', targetFilmId);

    if (payload.credits.length > 0) {
      const rows = payload.credits.map((c, idx) => ({
        film_id: targetFilmId,
        professional_id: c.professional_id,
        credit_role: c.credit_role,
        character_name: c.character_name?.trim() || null,
        billing_order: idx + 1,
      }));
      await supabase.from('film_credits').insert(rows);
    }
  }

  revalidatePath('/');
  revalidatePath('/films');
  revalidatePath('/admin/films');
  revalidatePath('/bmdb/films');
  return { success: true };
}

export async function deleteFilmAction(filmId: string) {
  const supabase = await createServerSupabase();
  const { error } = await supabase.from('films').delete().eq('id', filmId);
  if (error) return { error: error.message };

  revalidatePath('/');
  revalidatePath('/films');
  revalidatePath('/admin/films');
  revalidatePath('/bmdb/films');
  return { success: true };
}


