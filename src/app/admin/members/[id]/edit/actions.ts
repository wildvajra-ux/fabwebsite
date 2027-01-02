'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';
import { RegisterMemberPayload } from '@/app/admin/members/new/actions';
import {
  validateBhutanCid,
  validateBhutanPhone,
  validateEmail,
  validateAllSocialLinks,
} from '@/lib/validation';

export async function updateMemberAction(memberId: string, payload: RegisterMemberPayload) {
  const supabase = await createServerSupabase();

  const cidErr = validateBhutanCid(payload.cid_number);
  if (cidErr) return { error: cidErr };

  const phoneErr = validateBhutanPhone(payload.phone);
  if (phoneErr) return { error: phoneErr };

  const emailErr = validateEmail(payload.email);
  if (emailErr) return { error: emailErr };

  const { cleaned: cleanedSocials, errors: socialErrors } =
    validateAllSocialLinks(payload.social_links || {});
  const firstSocialErr = Object.values(socialErrors)[0];
  if (firstSocialErr) return { error: firstSocialErr };

  const permAddress = [
    payload.permanent_village,
    payload.permanent_gewog,
    payload.permanent_dzongkhag,
  ]
    .filter(Boolean)
    .join(', ');

  // 1. Update core member profile
  const { data: member, error } = await supabase
    .from('members')
    .update({
      fab_member_id: payload.fab_member_id?.trim() || undefined,
      membership_type_id: payload.membership_type_id,
      member_category_id: payload.member_category_id,
      member_group: payload.member_group_code,
      primary_fee_tier_id: payload.primary_fee_tier_id,
      professional_category: payload.professional_category,
      full_name: payload.full_name,
      stage_name: payload.stage_name || null,
      cid_number: payload.cid_number || null,
      phone: payload.phone || null,
      email: payload.email || null,
      public_email: payload.public_email || null,
      date_of_birth: payload.date_of_birth || null,
      gender: payload.gender || null,
      blood_group: payload.blood_group || null,
      permanent_dzongkhag: payload.permanent_dzongkhag || null,
      permanent_gewog: payload.permanent_gewog || null,
      permanent_village: payload.permanent_village || null,
      permanent_address: permAddress || null,
      present_dzongkhag: payload.present_dzongkhag || null,
      present_gewog: payload.present_gewog || null,
      present_village: payload.present_village || null,
      education_level: payload.education_level || null,
      professional_experience: payload.professional_experience || null,
      bio_summary: payload.bio_summary || null,
      reported_films: payload.reported_films?.trim() || null,
      awards_won: payload.awards_won || null,
      social_links: cleanedSocials,
      is_film_professional: payload.is_film_professional,
      status: payload.status,
      joined_date: payload.joined_date,
      expiry_date: payload.expiry_date || null,
      passport_photo_url: payload.passport_photo_url || null,
      application_fee_btn: payload.application_fee_btn,
      payment_mode: payload.payment_mode,
      payment_txn_id: payload.payment_txn_id || null,
      payment_receipt_url: payload.payment_receipt_url || null,
      debit_mandate_url: payload.debit_mandate_url || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', memberId)
    .select('id, fab_member_id')
    .single();

  if (error || !member) {
    return { error: error?.message || 'Failed to update member.' };
  }

  // 2. Sync Production Company (links member as producer/owner)
  if (payload.company_name?.trim()) {
    const { data: existingCo } = await supabase
      .from('production_companies')
      .select('id')
      .eq('owner_member_id', memberId)
      .maybeSingle();

    let companyId = existingCo?.id;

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
          owner_member_id: memberId,
          company_name: payload.company_name.trim(),
          bicma_license_no: payload.bicma_license_no?.trim() || null,
        })
        .select('id')
        .single();
      companyId = newCo?.id;
    }

    if (companyId) {
      await supabase
        .from('members')
        .update({ production_company_id: companyId })
        .eq('id', memberId);
    }
  }

  // 3. Sync Public BMDB Directory profile
  if (payload.is_film_professional) {
    const baseSlug = (payload.stage_name || payload.full_name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${member.fab_member_id.toLowerCase()}`;

    await supabase.from('film_professionals').upsert(
      {
        member_id: memberId,
        slug,
        display_name: payload.stage_name || payload.full_name,
        professional_category: payload.professional_category,
        bio_summary: payload.bio_summary || null,
        reported_films: payload.reported_films?.trim() || null,
        education_level: payload.education_level || null,
        professional_experience: payload.professional_experience || null,
        profile_pic_url: payload.passport_photo_url || null,
        social_links: cleanedSocials,
        public_email: payload.public_email || null,
        is_published: payload.status === 'active',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'member_id' }
    );
  } else {
    await supabase
      .from('film_professionals')
      .update({ is_published: false })
      .eq('member_id', memberId);
  }

  revalidatePath('/admin/members');
  revalidatePath(`/admin/members/${memberId}/edit`);
  revalidatePath('/professionals');
  return { success: true };
}
