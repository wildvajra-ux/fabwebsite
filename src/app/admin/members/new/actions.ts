'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';
import {
  validateBhutanCid,
  validateBhutanPhone,
  validateEmail,
  validateAllSocialLinks,
} from '@/lib/validation';

export interface RegisterMemberPayload {
  fab_member_id?: string;
  membership_type_id: string;
  member_category_id: string;
  member_group_code: string;
  primary_fee_tier_id: string;
  professional_category: string;
  secondary_tier_ids: string[];
  full_name: string;
  stage_name?: string;
  cid_number?: string;
  phone?: string;
  email?: string;
  public_email?: string;
  date_of_birth?: string;
  gender?: string;
  blood_group?: string;
  permanent_dzongkhag?: string;
  permanent_gewog?: string;
  permanent_village?: string;
  present_dzongkhag?: string;
  present_gewog?: string;
  present_village?: string;
  education_level?: string;
  professional_experience?: string;
  bio_summary?: string;
  reported_films?: string;
  awards_won?: string;
  social_links: Record<string, string>;
  is_film_professional: boolean;
  status: 'registered' | 'active' | 'suspended' | 'resigned' | 'deceased';
  joined_date: string;
  expiry_date?: string | null;
  passport_photo_url?: string;
  application_fee_btn: number;
  payment_mode: string;
  payment_txn_id?: string;
  payment_receipt_url?: string;
  debit_mandate_url?: string;
  company_name?: string;
  bicma_license_no?: string;
}

export async function registerMemberAction(payload: RegisterMemberPayload) {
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

  // 1. Insert core member
  const { data: member, error: memberErr } = await supabase
    .from('members')
    .insert({
      fab_member_id: payload.fab_member_id?.trim() || null,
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
    })
    .select('id, fab_member_id')
    .single();

  if (memberErr || !member) {
    return { error: memberErr?.message || 'Failed to create member record.' };
  }

  // 2. Insert primary & secondary designations
  const designationRows = [
    { member_id: member.id, fee_tier_id: payload.primary_fee_tier_id, is_primary: true },
    ...payload.secondary_tier_ids
      .filter((id) => id !== payload.primary_fee_tier_id)
      .map((id) => ({ member_id: member.id, fee_tier_id: id, is_primary: false })),
  ];
  await supabase.from('member_designations').insert(designationRows);

  // 3. Record initial payment in ledger
  await supabase.from('membership_payments').insert({
    member_id: member.id,
    membership_type_id: payload.membership_type_id,
    fee_tier_id: payload.primary_fee_tier_id,
    payment_purpose: 'new_registration',
    amount_btn: payload.application_fee_btn,
    payment_mode: payload.payment_mode,
    payment_txn_id: payload.payment_txn_id || null,
    payment_receipt_url: payload.payment_receipt_url || null,
    debit_mandate_url: payload.debit_mandate_url || null,
    period_start: payload.joined_date,
    period_end: payload.expiry_date || null,
  });

  // 4. Optional Production Company record (links member as producer/owner)
  if (payload.company_name?.trim()) {
    const { data: createdCo } = await supabase
      .from('production_companies')
      .insert({
        owner_member_id: member.id,
        company_name: payload.company_name.trim(),
        bicma_license_no: payload.bicma_license_no?.trim() || null,
        office_dzongkhag:
          payload.present_dzongkhag || payload.permanent_dzongkhag || null,
        contact_phone: payload.phone || null,
        contact_email: payload.email || null,
      })
      .select('id')
      .single();

    if (createdCo?.id) {
      await supabase
        .from('members')
        .update({ production_company_id: createdCo.id })
        .eq('id', member.id);
    }
  }

  // 5. Sync to public film_professionals directory if enabled
  if (payload.is_film_professional) {
    const baseSlug = (payload.stage_name || payload.full_name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${member.fab_member_id.toLowerCase()}`;

    await supabase.from('film_professionals').insert({
      member_id: member.id,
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
    });
  }

  revalidatePath('/admin/members');
  revalidatePath('/membership/directory');
  revalidatePath('/professionals');
  return { success: true, fabMemberId: member.fab_member_id };
}

export async function toggleMemberFeaturedAction(memberId: string, nextFeatured: boolean) {
  const supabase = await createServerSupabase();

  const { data: existing } = await supabase
    .from('film_professionals')
    .select('id')
    .eq('member_id', memberId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from('film_professionals')
      .update({ is_featured: nextFeatured, updated_at: new Date().toISOString() })
      .eq('id', existing.id);

    if (error) return { error: error.message };
  } else {
    const { data: member } = await supabase
      .from('members')
      .select('*')
      .eq('id', memberId)
      .single();

    if (!member) return { error: 'Member not found.' };

    const baseSlug = (member.stage_name || member.full_name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${(member.fab_member_id || member.id.slice(0, 6)).toLowerCase()}`;

    const { error } = await supabase.from('film_professionals').insert({
      member_id: member.id,
      slug,
      display_name: member.stage_name || member.full_name,
      professional_category: member.professional_category,
      bio_summary: member.bio_summary || null,
      reported_films: member.reported_films || null,
      education_level: member.education_level || null,
      professional_experience: member.professional_experience || null,
      profile_pic_url: member.passport_photo_url || null,
      social_links: member.social_links || {},
      public_email: member.public_email || member.email || null,
      is_published: member.status === 'active',
      is_featured: nextFeatured,
    });

    if (error) return { error: error.message };
  }

  revalidatePath('/admin');
  revalidatePath('/admin/members');
  revalidatePath('/professionals');
  revalidatePath('/');
  return { ok: true };
}
