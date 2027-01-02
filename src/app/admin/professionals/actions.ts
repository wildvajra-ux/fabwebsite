'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';
import { validateAllSocialLinks, validateEmail } from '@/lib/validation';

export interface SaveProfessionalPayload {
  display_name: string;
  professional_category: string;
  bio_summary: string;
  reported_films: string;
  education_level: string;
  professional_experience: string;
  public_email: string;
  profile_pic_url: string;
  gallery_urls: string[];
  social_links: Record<string, string>;
  is_published: boolean;
  is_featured: boolean;
  credits: {
    film_id: string;
    credit_role: string;
    character_name: string;
  }[];
}

export async function saveProfessionalAction(
  payload: SaveProfessionalPayload,
  professionalId?: string
) {
  const supabase = await createServerSupabase();

  if (!payload.display_name.trim()) {
    return { error: 'Display name is required.' };
  }

  const emailErr = validateEmail(payload.public_email);
  if (emailErr) return { error: emailErr };

  const { cleaned: cleanedSocials, errors: socialErrors } =
    validateAllSocialLinks(payload.social_links || {});
  const firstSocialErr = Object.values(socialErrors)[0];
  if (firstSocialErr) return { error: firstSocialErr };

  const cleanGallery = (payload.gallery_urls || [])
    .map((u) => u.trim())
    .filter(Boolean);

  let targetProId = professionalId;

  if (targetProId) {
    const { error } = await supabase
      .from('film_professionals')
      .update({
        display_name: payload.display_name.trim(),
        professional_category: payload.professional_category.trim() || null,
        bio_summary: payload.bio_summary.trim() || null,
        reported_films: payload.reported_films.trim() || null,
        education_level: payload.education_level.trim() || null,
        professional_experience: payload.professional_experience.trim() || null,
        public_email: payload.public_email.trim() || null,
        profile_pic_url: payload.profile_pic_url.trim() || null,
        gallery_urls: cleanGallery,
        social_links: cleanedSocials,
        is_published: payload.is_published,
        is_featured: payload.is_featured,
        updated_at: new Date().toISOString(),
      })
      .eq('id', targetProId);

    if (error) return { error: error.message };
  } else {
    const baseSlug = payload.display_name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${Date.now().toString(36)}`;

    const { data: created, error } = await supabase
      .from('film_professionals')
      .insert({
        slug,
        display_name: payload.display_name.trim(),
        professional_category: payload.professional_category.trim() || null,
        bio_summary: payload.bio_summary.trim() || null,
        reported_films: payload.reported_films.trim() || null,
        education_level: payload.education_level.trim() || null,
        professional_experience: payload.professional_experience.trim() || null,
        public_email: payload.public_email.trim() || null,
        profile_pic_url: payload.profile_pic_url.trim() || null,
        gallery_urls: cleanGallery,
        social_links: cleanedSocials,
        is_published: payload.is_published,
        is_featured: payload.is_featured,
      })
      .select('id')
      .single();

    if (error || !created) {
      return { error: error?.message || 'Failed to create professional.' };
    }
    targetProId = created.id;
  }

  // Sync filmography credits for this professional
  if (targetProId) {
    await supabase
      .from('film_credits')
      .delete()
      .eq('professional_id', targetProId);

    const validCredits = (payload.credits || []).filter(
      (c) => c.film_id && c.credit_role.trim()
    );

    if (validCredits.length > 0) {
      const { error: credErr } = await supabase.from('film_credits').insert(
        validCredits.map((c, idx) => ({
          film_id: c.film_id,
          professional_id: targetProId,
          credit_role: c.credit_role.trim(),
          character_name: c.character_name?.trim() || null,
          billing_order: idx + 1,
        }))
      );
      if (credErr) return { error: credErr.message };
    }
  }

  revalidatePath('/admin/professionals');
  revalidatePath('/professionals');
  revalidatePath('/films');
  revalidatePath('/');
  return { ok: true };
}

export async function toggleProFlagsAction(
  id: string,
  updates: { is_published?: boolean; is_featured?: boolean }
) {
  const supabase = await createServerSupabase();
  const { error } = await supabase
    .from('film_professionals')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/admin/professionals');
  revalidatePath('/professionals');
  revalidatePath('/');
  return { ok: true };
}
