'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';

export interface PublicMemberPayload {
  mode: 'apply' | 'update';
  full_name: string;
  stage_name: string | null;
  cid_number: string;
  date_of_birth: string | null;
  gender: string | null;
  phone: string;
  email: string;
  permanent_dzongkhag: string | null;
  permanent_gewog: string | null;
  permanent_village: string | null;
  present_dzongkhag: string | null;
  present_gewog: string | null;
  present_village: string | null;
  professional_category: string;
  education_level: string | null;
  professional_experience: string | null;
  bio_summary: string | null;
  awards_won: string | null;
  website_url: string | null;
  social_links: Record<string, string>;
  passport_photo_url: string | null;
  payment_receipt_url?: string;
  payment_txn_id?: string;
  is_film_professional: boolean;
}

export async function submitPublicMemberAction(payload: PublicMemberPayload) {
  const supabase = await createServerSupabase();
  const cleanCid = payload.cid_number.replace(/\s+/g, '');

  if (payload.mode === 'update') {
    const { data: existing, error: findErr } = await supabase
      .from('members')
      .select('id, status')
      .eq('cid_number', cleanCid)
      .maybeSingle();

    if (findErr || !existing) {
      return { error: 'No existing member found with this 11-digit CID number.' };
    }

    const { error: updateErr } = await supabase
      .from('members')
      .update({
        full_name: payload.full_name,
        stage_name: payload.stage_name,
        date_of_birth: payload.date_of_birth,
        gender: payload.gender,
        phone: payload.phone,
        email: payload.email,
        public_email: payload.email,
        permanent_dzongkhag: payload.permanent_dzongkhag,
        permanent_gewog: payload.permanent_gewog,
        permanent_village: payload.permanent_village,
        present_dzongkhag: payload.present_dzongkhag,
        present_gewog: payload.present_gewog,
        present_village: payload.present_village,
        professional_category: payload.professional_category,
        education_level: payload.education_level,
        professional_experience: payload.professional_experience,
        bio_summary: payload.bio_summary,
        awards_won: payload.awards_won,
        website_url: payload.website_url,
        social_links: payload.social_links,
        passport_photo_url: payload.passport_photo_url,
        is_film_professional: payload.is_film_professional,
        status: 'registered',
        admin_notes: `Online Profile Update (${new Date().toLocaleDateString('en-GB')})`,
      })
      .eq('id', existing.id);

    if (updateErr) {
      return { error: updateErr.message || 'Could not update profile.' };
    }

    revalidatePath('/admin/members');
    revalidatePath('/membership/directory');
    return { ok: true };
  }

  // New Registration ('apply')
  const { data: dup } = await supabase
    .from('members')
    .select('id')
    .eq('cid_number', cleanCid)
    .maybeSingle();

  if (dup) {
    return {
      error: 'This CID number is already registered. Please use "Update Existing Profile" instead.',
    };
  }

  const { error: insertErr } = await supabase.from('members').insert({
    full_name: payload.full_name,
    stage_name: payload.stage_name,
    cid_number: cleanCid,
    date_of_birth: payload.date_of_birth,
    gender: payload.gender,
    phone: payload.phone,
    email: payload.email,
    public_email: payload.email,
    permanent_dzongkhag: payload.permanent_dzongkhag,
    permanent_gewog: payload.permanent_gewog,
    permanent_village: payload.permanent_village,
    present_dzongkhag: payload.present_dzongkhag,
    present_gewog: payload.present_gewog,
    present_village: payload.present_village,
    professional_category: payload.professional_category,
    education_level: payload.education_level,
    professional_experience: payload.professional_experience,
    bio_summary: payload.bio_summary,
    awards_won: payload.awards_won,
    website_url: payload.website_url,
    social_links: payload.social_links,
    passport_photo_url: payload.passport_photo_url,
    payment_receipt_url: payload.payment_receipt_url || null,
    payment_txn_id: payload.payment_txn_id || null,
    is_film_professional: payload.is_film_professional,
    status: 'registered',
    admin_notes: `Online New Registration (${new Date().toLocaleDateString('en-GB')})`,
  });

  if (insertErr) {
    return { error: insertErr.message || 'Could not submit registration.' };
  }

  revalidatePath('/admin/members');
  revalidatePath('/membership/directory');
  return { ok: true };
}

export async function getBhutanLocationsAction() {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from('bhutan_locations')
    .select('dzongkhag, name')
    .order('name');
  return data ?? [];
}
