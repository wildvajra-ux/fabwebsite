'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';

export type MemberStatus =
  | 'registered'
  | 'active'
  | 'suspended'
  | 'resigned'
  | 'deceased';

function revalidateAllMemberPaths() {
  revalidatePath('/admin');
  revalidatePath('/admin/members');
  revalidatePath('/membership/directory');
  revalidatePath('/bmdb/professionals');
  revalidatePath('/');
}

async function ensureProfessionalRecord(
  supabase: Awaited<ReturnType<typeof createServerSupabase>>,
  memberId: string
) {
  const { data: existing } = await supabase
    .from('film_professionals')
    .select('id')
    .eq('member_id', memberId)
    .maybeSingle();

  if (existing) return existing.id;

  const { data: member } = await supabase
    .from('members')
    .select('*')
    .eq('id', memberId)
    .single();

  if (!member) return null;

  const baseSlug = (member.stage_name || member.full_name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const slug = `${baseSlug}-${(member.fab_member_id || member.id.slice(0, 6)).toLowerCase()}`;

  const { data: inserted } = await supabase
    .from('film_professionals')
    .insert({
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
      is_published: Boolean(member.is_film_professional && member.status === 'active'),
      is_featured: false,
    })
    .select('id')
    .single();

  return inserted?.id ?? null;
}

export async function updateMemberStatusAction(memberId: string, status: MemberStatus) {
  const supabase = await createServerSupabase();
  const isRestricted = status === 'suspended' || status === 'resigned' || status === 'deceased';

  const { data: member, error } = await supabase
    .from('members')
    .update({
      status,
      ...(isRestricted ? { is_film_professional: false } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq('id', memberId)
    .select('is_film_professional')
    .single();

  if (error) return { error: error.message };

  const allowPublic = !isRestricted && Boolean(member?.is_film_professional);

  await supabase
    .from('film_professionals')
    .update({
      is_published: status === 'active' && allowPublic,
      ...(allowPublic ? {} : { is_featured: false }),
      updated_at: new Date().toISOString(),
    })
    .eq('member_id', memberId);

  revalidateAllMemberPaths();
  return { success: true };
}

export async function toggleMemberPublicBmdbAction(memberId: string, isPublic: boolean) {
  const supabase = await createServerSupabase();

  const { data: member, error } = await supabase
    .from('members')
    .update({ is_film_professional: isPublic, updated_at: new Date().toISOString() })
    .eq('id', memberId)
    .select('status')
    .single();

  if (error) return { error: error.message };

  const proId = await ensureProfessionalRecord(supabase, memberId);
  if (proId) {
    await supabase
      .from('film_professionals')
      .update({
        is_published: isPublic && member?.status === 'active',
        // Automatically unfeature whenever Public BMDB is turned off
        ...(isPublic ? {} : { is_featured: false }),
        updated_at: new Date().toISOString(),
      })
      .eq('id', proId);
  }

  revalidateAllMemberPaths();
  return { ok: true };
}

export async function toggleMemberFeaturedAction(memberId: string, nextFeatured: boolean) {
  const supabase = await createServerSupabase();
  const proId = await ensureProfessionalRecord(supabase, memberId);

  if (!proId) return { error: 'Could not locate or create professional profile.' };

  const { error } = await supabase
    .from('film_professionals')
    .update({ is_featured: nextFeatured, updated_at: new Date().toISOString() })
    .eq('id', proId);

  if (error) return { error: error.message };

  revalidateAllMemberPaths();
  return { ok: true };
}

export async function activateMemberAction(memberId: string) {
  const supabase = await createServerSupabase();

  const { data: member, error } = await supabase
    .from('members')
    .update({
      status: 'active',
      admin_notes: 'Reviewed & Activated by Admin',
      updated_at: new Date().toISOString(),
    })
    .eq('id', memberId)
    .select('is_film_professional')
    .single();

  if (error) return { error: error.message };

  if (member?.is_film_professional) {
    const proId = await ensureProfessionalRecord(supabase, memberId);
    if (proId) {
      await supabase
        .from('film_professionals')
        .update({ is_published: true, updated_at: new Date().toISOString() })
        .eq('id', proId);
    }
  }

  revalidateAllMemberPaths();
  return { ok: true };
}

export async function markMemberReviewedAction(id: string) {
  const supabase = await createServerSupabase();
  const { error } = await supabase
    .from('members')
    .update({ admin_notes: 'Reviewed by Admin' })
    .eq('id', id);

  if (error) return { error: error.message };

  revalidateAllMemberPaths();
  return { ok: true };
}

export async function deleteMemberAction(memberId: string) {
  const supabase = await createServerSupabase();
  const { error } = await supabase.from('members').delete().eq('id', memberId);

  if (error) return { error: error.message };

  revalidateAllMemberPaths();
  return { success: true };
}
