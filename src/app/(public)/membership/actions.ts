'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';
import {
  validateBhutanCid,
  validateBhutanPhone,
  validateEmail,
  validateAllSocialLinks,
} from '@/lib/validation';

export interface PublicMemberPayload {
  mode: 'apply' | 'update';
  full_name: string;
  stage_name: string | null;
  cid_number: string;
  date_of_birth: string | null;
  gender: string | null;
  blood_group?: string | null;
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
  reported_films?: string | null;
  company_name?: string | null;
  bicma_license_no?: string | null;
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

  const cidErr = validateBhutanCid(cleanCid);
  if (cidErr) return { error: cidErr };

  const phoneErr = validateBhutanPhone(payload.phone);
  if (phoneErr) return { error: phoneErr };

  const emailErr = validateEmail(payload.email);
  if (emailErr) return { error: emailErr };

  const { cleaned: cleanedSocials, errors: socialErrors } =
    validateAllSocialLinks(payload.social_links || {});
  const firstSocialErr = Object.values(socialErrors)[0];
  if (firstSocialErr) return { error: firstSocialErr };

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
        blood_group: payload.blood_group || null,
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
        reported_films: payload.reported_films || null,
        awards_won: payload.awards_won,
        website_url: payload.website_url,
        social_links: cleanedSocials,
        passport_photo_url: payload.passport_photo_url,
        is_film_professional: payload.is_film_professional,
        status: 'registered',
        admin_notes: `Online Profile Update (${new Date().toLocaleDateString('en-GB')})`,
      })
      .eq('id', existing.id);

    if (updateErr) {
      return { error: updateErr.message || 'Could not update profile.' };
    }

    if (payload.company_name?.trim()) {
      const { data: existingCo } = await supabase
        .from('production_companies')
        .select('id')
        .eq('owner_member_id', existing.id)
        .maybeSingle();

      if (existingCo) {
        await supabase
          .from('production_companies')
          .update({
            company_name: payload.company_name.trim(),
            bicma_license_no: payload.bicma_license_no?.trim() || null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingCo.id);
      } else {
        const { data: newCo } = await supabase
          .from('production_companies')
          .insert({
            owner_member_id: existing.id,
            company_name: payload.company_name.trim(),
            bicma_license_no: payload.bicma_license_no?.trim() || null,
            office_dzongkhag: payload.present_dzongkhag || payload.permanent_dzongkhag || null,
            contact_phone: payload.phone || null,
            contact_email: payload.email || null,
          })
          .select('id')
          .single();

        if (newCo?.id) {
          await supabase
            .from('members')
            .update({ production_company_id: newCo.id })
            .eq('id', existing.id);
        }
      }
    }

    revalidatePath('/admin/members');
    revalidatePath('/admin/production-companies');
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

  const { data: insertedMember, error: insertErr } = await supabase
    .from('members')
    .insert({
      full_name: payload.full_name,
      stage_name: payload.stage_name,
      cid_number: cleanCid,
      date_of_birth: payload.date_of_birth,
      gender: payload.gender,
      blood_group: payload.blood_group || null,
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
    reported_films: payload.reported_films || null,
    awards_won: payload.awards_won,
    website_url: payload.website_url,
    social_links: cleanedSocials,
    passport_photo_url: payload.passport_photo_url,
    payment_receipt_url: payload.payment_receipt_url || null,
    payment_txn_id: payload.payment_txn_id || null,
    is_film_professional: payload.is_film_professional,
    status: 'registered',
    admin_notes: `Online New Registration (${new Date().toLocaleDateString('en-GB')})`,
  })
    .select('id')
    .single();

  if (insertErr || !insertedMember) {
    return { error: insertErr?.message || 'Could not submit registration.' };
  }

  if (payload.company_name?.trim()) {
    const { data: newCo } = await supabase
      .from('production_companies')
      .insert({
        owner_member_id: insertedMember.id,
        company_name: payload.company_name.trim(),
        bicma_license_no: payload.bicma_license_no?.trim() || null,
        office_dzongkhag: payload.present_dzongkhag || payload.permanent_dzongkhag || null,
        contact_phone: payload.phone || null,
        contact_email: payload.email || null,
      })
      .select('id')
      .single();

    if (newCo?.id) {
      await supabase
        .from('members')
        .update({ production_company_id: newCo.id })
        .eq('id', insertedMember.id);
    }
  }

  revalidatePath('/admin/members');
  revalidatePath('/admin/production-companies');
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

export async function verifyMemberForUpdateAction(
  cid: string,
  secondFactor?: string
) {
  const supabase = await createServerSupabase();
  const cleanCid = cid.replace(/\s+/g, '');

  const { data, error: rpcErr } = await supabase.rpc('verify_member_by_cid', {
    p_cid: cleanCid,
  });

  if (rpcErr) {
    return { error: rpcErr.message };
  }

  const found = Array.isArray(data) ? data[0] : data;
  if (!found) {
    return {
      error:
        'No registered member found with this CID number. Please check your 11-digit CID or submit a new registration.',
    };
  }

  const { data: meta } = await supabase
    .from('members')
    .select('admin_notes, phone, date_of_birth')
    .eq('id', found.id)
    .single();

  const hasUpdatedBefore = Boolean(
    (meta?.admin_notes || found.admin_notes || '').trim()
  );
  const savedPhoneDigits = (meta?.phone || found.phone || '').replace(/\D/g, '').slice(-8);
  const savedDob = (meta?.date_of_birth || found.date_of_birth || '').trim();

  if (hasUpdatedBefore && (savedPhoneDigits || savedDob)) {
    const input = (secondFactor || '').trim();
    if (!input) {
      return {
        requiresSecondCheck: true,
        hasPhone: Boolean(savedPhoneDigits),
        hasDob: Boolean(savedDob),
      };
    }

    const inputDigits = input.replace(/\D/g, '').slice(-8);
    const phoneMatches =
      Boolean(savedPhoneDigits) &&
      inputDigits.length >= 8 &&
      inputDigits === savedPhoneDigits;
    const dobMatches = Boolean(savedDob) && input === savedDob;

    if (!phoneMatches && !dobMatches) {
      return {
        requiresSecondCheck: true,
        hasPhone: Boolean(savedPhoneDigits),
        hasDob: Boolean(savedDob),
        error:
          'The phone number or date of birth does not match our records for this CID.',
      };
    }
  }

  return {
    member: {
      ...found,
      cid_number: cleanCid,
    },
  };
}
