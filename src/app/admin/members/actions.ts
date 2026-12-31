'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';

export type MemberStatus =
  | 'registered'
  | 'active'
  | 'suspended'
  | 'resigned'
  | 'deceased';

export async function updateMemberStatusAction(memberId: string, status: MemberStatus) {
  const supabase = await createServerSupabase();

  const { error } = await supabase
    .from('members')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', memberId);

  if (error) return { error: error.message };

  // Keep public BMDB directory visibility synced with active status
  await supabase
    .from('film_professionals')
    .update({ is_published: status === 'active', updated_at: new Date().toISOString() })
    .eq('member_id', memberId);

  revalidatePath('/admin/members');
  revalidatePath('/admin');
  revalidatePath('/membership/directory');
  revalidatePath('/bmdb/professionals');
  return { success: true };
}

export async function activateMemberAction(memberId: string) {
  const supabase = await createServerSupabase();

  const { error } = await supabase
    .from('members')
    .update({
      status: 'active',
      admin_notes: 'Reviewed & Activated by Admin',
      updated_at: new Date().toISOString(),
    })
    .eq('id', memberId);

  if (error) return { error: error.message };

  await supabase
    .from('film_professionals')
    .update({ is_published: true, updated_at: new Date().toISOString() })
    .eq('member_id', memberId);

  revalidatePath('/admin/members');
  revalidatePath('/admin');
  revalidatePath('/membership/directory');
  revalidatePath('/bmdb/professionals');
  return { ok: true };
}

export async function deleteMemberAction(memberId: string) {
  const supabase = await createServerSupabase();

  const { error } = await supabase.from('members').delete().eq('id', memberId);

  if (error) return { error: error.message };

  revalidatePath('/admin/members');
  revalidatePath('/admin');
  revalidatePath('/membership/directory');
  revalidatePath('/bmdb/professionals');
  return { success: true };
}

export async function markMemberReviewedAction(id: string) {
  const supabase = await createServerSupabase();
  const { error } = await supabase
    .from('members')
    .update({ admin_notes: 'Reviewed by Admin' })
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }
  revalidatePath('/admin/members');
  revalidatePath('/admin');
  return { ok: true };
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
  revalidatePath('/bmdb/professionals');
  revalidatePath('/');
  return { ok: true };
}
